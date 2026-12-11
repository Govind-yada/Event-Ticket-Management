const CATEGORY_IMAGES = {
  technology: '/images/cat-technology.jpg',
  conference: '/images/cat-technology.jpg',
  music: '/images/cat-music.jpg',
  workshop: '/images/cat-workshop.jpg',
  comedy: '/images/cat-music.jpg',
  sports: '/images/cat-sports.jpg',
  business: '/images/cat-workshop.jpg',
};

export function getEventImage(event) {
  if (event?.imageUrl) return event.imageUrl;
  const key = (event?.category || '').toLowerCase();
  return CATEGORY_IMAGES[key] || '/images/hero-events.jpg';
}
