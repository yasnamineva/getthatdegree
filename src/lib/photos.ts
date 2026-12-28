import credits from "@/data/photos.json";

export type PhotoCredit = {
  /** What the photo shows, as the source describes it. */
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  /** Where the original is published. */
  page: string;
};

/** Who took each photo in public/photos, and under which licence. Large: use it on the server only. */
export const photoCredits: Record<string, PhotoCredit> = credits;

/** Universities with no freely licensed photo: theirs shows the city, and the page says so. */
export const cityPhotos = new Set(["ehl", "dit", "hunimed", "nsa", "uif", "nhh", "fh-wien", "nova-ims", "catolica-lisbon", "lusofona", "iseg", "tallinn-university", "khalifa", "metu", "euc", "mcast", "via-animation"]);
