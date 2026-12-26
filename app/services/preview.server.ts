import dns from "node:dns"
import http from "node:http"
import https from "node:https"
import { BlockList, isIP, type LookupFunction } from "node:net"

import { Parser } from "htmlparser2"

// The target page is chosen by whoever created the link, so treat it as
// hostile: bound the time, size, redirects and nesting we accept from it.
const TIMEOUT_MS = 3000
const MAX_BYTES = 1024 * 1024
const MAX_REDIRECTS = 5
const MAX_DEPTH = 256

// IPv4-mapped IPv6 addresses are matched against the IPv4 rules by Node
const internalAddresses = new BlockList()
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3]
] as const) {
  internalAddresses.addSubnet(network, prefix, "ipv4")
}
for (const [network, prefix] of [
  ["::", 96],
  ["64:ff9b::", 96],
  ["2002::", 16],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8]
] as const) {
  internalAddresses.addSubnet(network, prefix, "ipv6")
}

export const isInternalAddress = (address: string) =>
  internalAddresses.check(address, isIP(address) === 6 ? "ipv6" : "ipv4")

// Runs as part of connecting, so the address checked is the address used
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "")
    if (addresses.some(({ address }) => isInternalAddress(address))) {
      return callback(new Error(`${hostname} is an internal address`), "")
    }
    if (options.all) return callback(null, addresses)
    callback(null, addresses[0].address, addresses[0].family)
  })
}

const request = (url: URL, signal: AbortSignal) =>
  new Promise<http.IncomingMessage>((resolve, reject) => {
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(`Unsupported protocol ${url.protocol}`)
    }

    // `lookup` is skipped when the host is already an IP address
    const host = url.hostname.replace(/^\[|\]$/g, "")
    if (isIP(host) && isInternalAddress(host)) {
      throw new Error(`${host} is an internal address`)
    }

    const client = url.protocol === "https:" ? https : http
    client
      .get(
        url,
        {
          headers: { "User-Agent": "Mozilla/5.0 (LinkPreviewBot)" },
          lookup: publicLookup,
          signal
        },
        resolve
      )
      .on("error", reject)
  })

const fetchPage = async (target: string, signal: AbortSignal) => {
  let url = new URL(target)

  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const res = await request(url, signal)
    const status = res.statusCode ?? 0

    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy()
      url = new URL(res.headers.location, url)
      continue
    }

    if (status < 200 || status >= 300) {
      res.destroy()
      throw new Error(`HTTP ${status}`)
    }
    return res
  }

  throw new Error("Too many redirects")
}

export const createMetadataParser = () => {
  const meta = new Map<string, string>()
  let title: string | undefined
  let isInTitle = false
  let depth = 0

  const parser = new Parser({
    onopentag(name, attributes) {
      depth++
      if (name === "title" && title === undefined) {
        title = ""
        isInTitle = true
      } else if (name === "meta" && attributes.content) {
        for (const key of [attributes.name, attributes.property]) {
          if (key && !meta.has(key)) meta.set(key, attributes.content)
        }
      }
    },
    ontext(text) {
      if (isInTitle) title += text
    },
    onclosetag(name) {
      depth--
      if (name === "title") isInTitle = false
    }
  })

  return {
    /** Returns false once the page is nested too deeply to keep parsing */
    write(chunk: string) {
      // Small steps, so that the depth is checked before nesting gets costly
      for (let i = 0; i < chunk.length; i += 4096) {
        parser.write(chunk.slice(i, i + 4096))
        if (depth > MAX_DEPTH) return false
      }
      return true
    },
    result: () => ({
      title: title || meta.get("og:title"),
      description: meta.get("description") || meta.get("og:description"),
      image: meta.get("og:image") || meta.get("twitter:image")
    })
  }
}

export async function fetchMetadata(url: string) {
  try {
    const res = await fetchPage(url, AbortSignal.timeout(TIMEOUT_MS))
    const parser = createMetadataParser()
    let size = 0

    // Leaving the loop early also closes the connection
    res.setEncoding("utf8")
    for await (const chunk of res as AsyncIterable<string>) {
      size += Buffer.byteLength(chunk)
      if (!parser.write(chunk) || size >= MAX_BYTES) break
    }

    return { ...parser.result(), url }
  } catch (err) {
    console.error("Failed to fetch meta:", err)
    return null
  }
}
