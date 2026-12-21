// Shared primitives
type TextContent = string | string[]
type SanityImageFields = { width?: number; height?: number; sanityImage?: unknown }
type Thumbnail = { src: string; alt?: string } & SanityImageFields
type Image = { src: string; alt: string } & SanityImageFields
type Link = { url: string; external?: boolean }
type OgImage = { url: string; alt?: string }
type SeoFields = { seoTitle?: string; seoDescription?: string; ogImage?: OgImage }

export type ActivitySheet = {
    thumb: Thumbnail
    pdfUrl: string
    linkText?: string
    title?: string
    text?: TextContent
}

export type BuyLink = {
    url: string
    linkText: string
}

export type YouTube = {
    videoId: string
    title?: string
}

export type BookVideo = {
    url: string
    heading: string
    text?: TextContent
}

export type BookMiscPanel = {
    heading?: string
    text: TextContent
}

export type Book = {
    _type: "book"
    slug: string
    title: string
    pageLink?: Link
    cover: Thumbnail & { sanityImage?: unknown }
    backgroundTileUrl?: string
    blurb: TextContent
    description?: TextContent
    activitySheets?: ActivitySheet[]
    activitySheetsLayout?: 2 | 4
    buyLinks?: BuyLink[]
    youtube?: YouTube
    videos?: BookVideo[]
    miscPanel?: BookMiscPanel
    seriesSlugs?: string[] // optional: helps build series pages without references
} & SeoFields

export type BookSeriesSection = {
    _type: "bookSeriesSection"
    id: string // stable key for v-for
    title: string
    blurb?: RichTextParagraph[]
    cover: Thumbnail & { url?: string; sanityImage?: unknown }
    thumbnailCharacter: Omit<Thumbnail, "height"> & { height?: string }
    cta?: {
        text: string
        url: string
    }
    featuredBooks: Book[]
}

export type EditorialImage = Image & { photographerCredit?: string; sanityImage?: unknown }

export type EditorialHero = {
    eyebrow?: string
    title: string
    paragraphs?: RichTextParagraph[]
}

export type EditorialTextImageSection = {
    _type: "textImage"
    id: string
    eyebrow?: string
    title?: string
    paragraphs: RichTextParagraph[]
    image: EditorialImage
    imageSide?: "left" | "right"
    imageWidth?: "sm" | "md" | "lg"
    textWidth?: "sm" | "md" | "lg"
}

export type EditorialFeatureImageSection = {
    _type: "featureImage"
    id: string
    image: EditorialImage
    overline?: string
    title: string
    text?: TextContent
    credit?: string
    textPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right"
    creditPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right"
}

export type RichTextSpan = {
    text: string
    marks?: string[]
    strong?: boolean
    em?: boolean
    href?: string
    external?: boolean
}

export type RichTextMarkDef = {
    _key: string
    href: string
    blank?: boolean
}

export type RichTextParagraph =
    | string
    | {
        style?: string
        listItem?: 'bullet' | 'number'
        markDefs?: RichTextMarkDef[]
        spans: RichTextSpan[]
    }
    | {
        text: string
    }

export type FaqImage = Image & { href?: string; caption?: string }

export type FaqAnswerBlock =
    | {
        _type: "richText"
        paragraphs: RichTextParagraph[]
    }
    | {
        _type: "html"
        html: string
    }
    | {
        _type: "image"
        image: FaqImage
    }
    | {
        _type: "youtube"
        youtube: YouTube
    }

export type EditorialCalloutSection = {
    _type: "callout"
    id: string
    eyebrow?: string
    title?: string
    paragraphs?: RichTextParagraph[]
}

export type EditorialTwoColumnContent =
    | { title?: string; paragraphs: RichTextParagraph[] }
    | { title?: string; youtube: YouTube }

export type EditorialTwoColumnSection = {
    _type: "twoColumn"
    id: string
    eyebrow?: string
    left: EditorialTwoColumnContent
    right: EditorialTwoColumnContent
}

export type EditorialSplitStackSection = {
    _type: "splitStack"
    id: string
    eyebrow?: string
    title: string
    paragraphs: RichTextParagraph[]
    primaryImage: EditorialImage
    secondaryImage: EditorialImage
}

export type EditorialPageSection =
    | EditorialTextImageSection
    | EditorialFeatureImageSection
    | EditorialCalloutSection
    | EditorialTwoColumnSection
    | EditorialSplitStackSection

export type EditorialPage = {
    hero?: EditorialHero
    sections: EditorialPageSection[]
    comics?: Comic[]
} & SeoFields

export type HomePage = {
    hero?: EditorialTextImageSection
    seriesSections: BookSeriesSection[]
} & SeoFields

export type Comic = {
    _type: "comic"
    slug: string
    title: string
    thumbnail: Thumbnail
    blurb: TextContent
    ctaLabel?: string
    panels: Image[]
}

export type EventLink = {
    label: string
    url: string
}

export type EventSession = {
    title: string
    date?: string
    startTime?: string
    endTime?: string
    venue?: string
    city?: string
    description?: string
    links?: EventLink[]
}

export type Event = {
    _type: "event"
    title: string
    dateStart: string
    dateEnd?: string
    startTime?: string
    endTime?: string
    city?: string
    venue?: string
    country?: string
    mode?: "in-person" | "online"
    status?: "scheduled" | "past" | "publication"
    series?: string
    blurb: string
    description?: TextContent
    url?: string
    tags: string[]
    links?: EventLink[]
    images?: Image[]
    sessions?: EventSession[]
}

export type FaqItem = {
    question: string
    answer: FaqAnswerBlock[]
}

export type BlogPost = {
    _type: "blogPost"
    slug: string
    title?: string | null
    publishedAt: string
    excerpt?: string | null
    featuredImage?: import("~/composables/useBlogPosts").BlogPostSummary["featuredImage"]
    tags?: string[]
    bodyHtml?: string
    body?: unknown[]
} & SeoFields
