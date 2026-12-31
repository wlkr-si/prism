"use client"

import * as React from "react"
import { chartHref } from "@/lib/charts"
import { WEB } from "@/lib/prism/links"

export function LegacyLinks({ slugs }: { slugs: string[] }) {
  React.useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id === "installation") window.location.replace(`${WEB}/installation`)
    else if (id === "foundations") window.location.replace(`${WEB}/components/theme`)
    else if (slugs.includes(id)) window.location.replace(chartHref(id))
  }, [slugs])
  return null
}
