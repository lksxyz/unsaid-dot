import type { Song } from "#/data/song";

export type MessageEntry = {
	to: string;
	message: string;
	song: Song;
};

export const messages: MessageEntry[] = [
	{
		to: "the one I let go",
		message:
			"I hope the city has been kind to you. I still take the long way home past the corner where we used to talk.",
		song: {
			id: "the-night-we-met",
			title: "The Night We Met",
			artist: "Lord Huron",
			art: ["#2f3a56", "#141821"],
		},
	},
	{
		to: "Dad",
		message:
			"I wrote four texts the week you moved out. I sent none. I’m sorry I let pride take the last word.",
		song: {
			id: "sparks",
			title: "Sparks",
			artist: "Coldplay",
			art: ["#4a4e69", "#1f2033"],
		},
	},
	{
		to: "my best friend, once",
		message:
			"You said I changed. I did. I wish I had told you why before the door closed.",
		song: {
			id: "youth",
			title: "Youth",
			artist: "Daughter",
			art: ["#6f7d8c", "#2b3440"],
		},
	},
	{
		to: "someone I never met",
		message:
			"You were kind to me for one afternoon and I still remember your name.",
		song: {
			id: "motion-sickness",
			title: "Motion Sickness",
			artist: "Phoebe Bridgers",
			art: ["#8a6f8f", "#3d3142"],
		},
	},
	{
		to: "the version of me at seventeen",
		message: "It gets lighter. Not quickly, and not all at once, but it does.",
		song: {
			id: "landslide",
			title: "Landslide",
			artist: "Fleetwood Mac",
			art: ["#6b7d6a", "#2f3b2e"],
		},
	},
	{
		to: "Mom",
		message:
			"I found your handwriting on the recipe card. I can’t bring myself to rewrite it.",
		song: {
			id: "holocene",
			title: "Holocene",
			artist: "Bon Iver",
			art: ["#5d6b8a", "#2b3244"],
		},
	},
];
