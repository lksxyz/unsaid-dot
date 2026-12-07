import type { MouseEventHandler, ReactNode } from "react";

const sizes = {
	sm: "h-10 px-[18px] text-sm",
	md: "h-13 px-[26px] text-[15px]",
};

type CapsuleProps = {
	href?: string;
	type?: "button" | "submit";
	onClick?: MouseEventHandler<HTMLButtonElement>;
	size?: keyof typeof sizes;
	className?: string;
	children: ReactNode;
};

export function Capsule({
	href,
	type = "button",
	onClick,
	size = "md",
	className,
	children,
}: CapsuleProps) {
	const classes = [
		"inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-white font-bold tracking-[-0.005em] text-ink no-underline",
		"shadow-[var(--shadow-lift),inset_0_0_0_1px_rgb(31_27_22/0.08)]",
		"transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]",
		"hover:shadow-[0_1px_1px_rgb(31_27_22/0.06),0_14px_30px_rgb(31_27_22/0.14),inset_0_0_0_1px_rgb(31_27_22/0.08)]",
		"active:scale-[0.96] active:duration-100 motion-reduce:transition-none",
		sizes[size],
		className,
	]
		.filter(Boolean)
		.join(" ");

	if (href) {
		return (
			<a href={href} className={classes}>
				{children}
			</a>
		);
	}

	return (
		<button type={type} onClick={onClick} className={classes}>
			{children}
		</button>
	);
}
