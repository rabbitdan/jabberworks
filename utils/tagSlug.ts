// "Book Launch" -> "book-launch". Lowercasing also folds case-variant tags ("Bonehill Films" / "bonehill films") into one page.
export function tagSlug(tag: string): string {
  return tag.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
