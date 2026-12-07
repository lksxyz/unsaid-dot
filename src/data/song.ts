export type Song = {
	id: string;
	title: string;
	artist: string;
	cover?: string;
	art?: readonly [string, string];
	youtubeId?: string;
};
