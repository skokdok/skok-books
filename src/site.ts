import { getCollection } from 'astro:content';

export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
export const absolute = (path: string, site: URL) => new URL(url(path), site).href;
export const description = (body = '') => body.replace(/<!--[^]*?-->/g, '').trim().split(/\n\s*\n/, 1)[0].replace(/\s+/g, ' ');

export const bookPath = (id: string) => `books/${id}/`;

export async function library() {
  const [books, authors, chapters] = await Promise.all([
    getCollection('book'), getCollection('author'), getCollection('chapter', ({ data }) => !data.draft),
  ]);
  const writers = new Map(authors.map((author) => [author.id, author]));
  return {
    authors: authors.sort((a, b) => a.data.order - b.data.order),
    books: books.sort((a, b) => a.data.order - b.data.order).map((book) => {
      const author = writers.get(book.data.author);
      if (!author) throw new Error(`Для книги ${book.id} не найден автор ${book.data.author}`);
      return {
        book,
        author,
        chapters: book.data.status === 'published'
          ? chapters.filter((chapter) => chapter.id.startsWith(`${book.id}/`)).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
          : [],
      };
    }),
  };
}
