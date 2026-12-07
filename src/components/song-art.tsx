import type { Song } from "#/data/song";

type SongArtProps = {
	song: Song;
	className?: string;
};

export function SongArt({ song, className = "size-11" }: SongArtProps) {
	const [from, to] = song.art ?? ["#4a4e69", "#1f2033"];

	return (
		<div
			className={`relative shrink-0 overflow-hidden rounded-[10px] shadow-[inset_0_0_0_1px_rgb(31_27_22/0.08)] ${className}`}
			style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
		>
			{song.cover ? (
				<img src={song.cover} alt="" className="size-full object-cover" />
			) : (
				<span
					aria-hidden="true"
					className="absolute inset-0 grid place-items-center"
				>
					<span className="grid size-[64%] place-items-center rounded-full border border-white/35 text-[11px] font-bold text-white">
						{song.artist.charAt(0)}
					</span>
				</span>
			)}
		</div>
	);
}
