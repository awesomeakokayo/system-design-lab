/**
 * Local editorial cover images for the twelve design studios.
 * All photos are used under the Pexels License (free to use, attribution not
 * required but recorded here). Files are stored locally so the app makes no
 * third-party image requests at runtime.
 */
export type CaseMedia = {
  src: string;
  alt: string;
  sourceUrl: string;
};

export const CASE_MEDIA: Record<string, CaseMedia> = {
  "url-shortener": {
    src: "/images/cases/url-shortener.jpg",
    alt: "A red post box on a city street",
    sourceUrl: "https://www.pexels.com/photo/red-mailbox-near-street-22602074/",
  },
  "news-feed": {
    src: "/images/cases/news-feed.jpg",
    alt: "A cup of coffee beside a newspaper on a sunlit wooden table",
    sourceUrl: "https://www.pexels.com/photo/morning-coffee-with-newspaper-on-wooden-table-29085706/",
  },
  "chat-messaging": {
    src: "/images/cases/chat-messaging.jpg",
    alt: "Three friends sitting together, smiling at their phones",
    sourceUrl: "https://www.pexels.com/photo/a-group-of-friends-sitting-while-holding-their-mobile-phones-7489039/",
  },
  "notification-delivery": {
    src: "/images/cases/notification-delivery.jpg",
    alt: "A hand holding a smartphone showing a stack of notifications",
    sourceUrl: "https://www.pexels.com/photo/close-up-of-hand-holding-smartphone-with-notifications-32959143/",
  },
  "video-streaming": {
    src: "/images/cases/video-streaming.jpg",
    alt: "Friends watching a film projected onto the wall of a living room",
    sourceUrl: "https://www.pexels.com/photo/women-sitting-on-the-sofa-while-watching-a-movie-6552592/",
  },
  "file-storage": {
    src: "/images/cases/file-storage.jpg",
    alt: "An aisle of compact archive shelving in a modern storage room",
    sourceUrl: "https://www.pexels.com/photo/modern-library-archive-storage-room-with-compact-shelving-31139000/",
  },
  "ecommerce-backend": {
    src: "/images/cases/ecommerce-backend.jpg",
    alt: "Two warehouse workers carrying boxes along a tall aisle of stock",
    sourceUrl: "https://www.pexels.com/photo/warehouse-workers-carrying-boxes-4487361/",
  },
  "payment-wallet": {
    src: "/images/cases/payment-wallet.jpg",
    alt: "A customer tapping a bank card on a payment terminal at a cafe",
    sourceUrl: "https://www.pexels.com/photo/close-up-shot-of-a-person-paying-through-credit-card-7755457/",
  },
  "ride-hailing": {
    src: "/images/cases/ride-hailing.jpg",
    alt: "Overhead view of a city street at night with pedestrians and a taxi",
    sourceUrl: "https://www.pexels.com/photo/aerial-view-of-city-street-at-night-with-taxi-40535173/",
  },
  "ai-document-assistant": {
    src: "/images/cases/ai-document-assistant.jpg",
    alt: "A light-filled modern library with curved wooden bookshelves",
    sourceUrl: "https://www.pexels.com/photo/modern-library-interior-with-circular-design-in-jerusalem-41072101/",
  },
  "ai-customer-support": {
    src: "/images/cases/ai-customer-support.jpg",
    alt: "A smiling support agent wearing a headset by a bright window",
    sourceUrl: "https://www.pexels.com/photo/woman-wearing-headset-smiling-8866777/",
  },
  "ai-coding-assistant": {
    src: "/images/cases/ai-coding-assistant.jpg",
    alt: "Two developers looking at code together on a laptop screen",
    sourceUrl: "https://www.pexels.com/photo/two-women-looking-at-the-code-at-laptop-1181263/",
  },
};

export function caseMedia(id: string): CaseMedia | undefined {
  return CASE_MEDIA[id];
}
