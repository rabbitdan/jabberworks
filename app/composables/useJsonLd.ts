// Drops empty values; `<` is escaped so the JSON can't close the script tag.
const serialize = (data: object) =>
  JSON.stringify(data, (_, v) => (v == null || v === "" ? undefined : v)).replace(/</g, "\\u003c")

export function sarahPerson(home: string) {
  return {
    "@type": "Person",
    name: "Sarah McIntyre",
    jobTitle: "Author and illustrator",
    url: home,
    sameAs: ["https://instagram.com/jabberworks"],
  }
}

// `home` is resolved here because withSiteUrl needs the Nuxt context, which is gone when head tags resolve.
export function useJsonLd(getData: (canonical: string, home: string) => object | null) {
  const canonical = useCanonicalUrl()
  const home = withSiteUrl("/")
  useHead(() => {
    const data = getData(canonical.value, home.value)
    return {
      script: data
        ? [{ type: "application/ld+json", innerHTML: serialize({ "@context": "https://schema.org", ...data }) }]
        : [],
    }
  })
}
