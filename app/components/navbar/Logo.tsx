import ImageLogo from "~/assets/logo.svg"
import ImageLogoInverted from "~/assets/logo-inverted.svg"

/** Black logo in light mode, white (inverted) in dark mode. Toggled purely in
    CSS so it always matches the theme. */
export default function Logo() {
  return (
    <>
      <img
        src={ImageLogo}
        className="block dark:hidden h-8 w-auto"
        alt="pndek.in"
      />
      <img
        src={ImageLogoInverted}
        className="hidden dark:block h-8 w-auto"
        alt="pndek.in"
      />
    </>
  )
}
