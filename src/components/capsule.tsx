import type { MouseEventHandler, ReactNode } from "react";

const sizes = {
	sm: "h-11 px-[18px] text-sm",
	md: "h-13 px-[26px] text-[15px]",
};

type CapsuleProps = {
	href?: string;
	type?: "button" | "submit";
	onClick?: MouseEventHandler<HTMLButtonElement>;
	size?: keyof typeof sizes;
	className?: string;
	disabled?: boolean;
	children: ReactNode;
};

export function Capsule({
	href,
	type = "button",
	onClick,
	size = "md",
	className,
	disabled = false,
	children,
}: CapsuleProps) {
	const classes = [
		"inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink font-bold tracking-[-0.005em] text-paper no-underline group",
		"shadow-[0_1px_1px_rgb(39_35_29/0.14),0_14px_28px_-16px_rgb(39_35_29/0.5)]",
		"transition-[transform,box-shadow] duration-300 ease-[var(--ease-out)]",
		"hover:-translate-y-0.5 hover:shadow-[0_1px_1px_rgb(39_35_29/0.14),0_20px_34px_-16px_rgb(39_35_29/0.5)]",
		"active:scale-[0.97] active:duration-100 motion-reduce:transition-none",
		disabled ? "pointer-events-none opacity-60" : "",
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
		<button
			type={type}
			onClick={onClick}
			disabled={disabled}
			className={classes}
		>
			{children}
		</button>
	);
}
