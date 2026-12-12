
export type Event = {
  id: string;
  slug: string;
  title: string;
  image: string;
  poster: string;
  location: string;
  venue: string;
  organizer: string;
  category: string;
  price: string;
  tickets: string;
  soldCount: number;
  date: string;
  createdAt: string;
};

export type UpcomingEvent = Pick<
  Event,
  "id" | "title" | "image" | "location" | "organizer" | "price" | "date"
>;
