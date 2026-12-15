export default function ApertureGlyph(props: { size?: number }) {
	const size = props.size ?? 12;
	return (
		<svg
			viewBox="0 0 16 16"
			width={size}
			height={size}
			fill="none"
			aria-hidden="true"
		>
			<circle
				cx="8"
				cy="8"
				r="6"
				stroke="currentColor"
				stroke-width="1.1"
				stroke-dasharray="8.5 3"
			/>
			<circle cx="8" cy="8" r="1.8" fill="currentColor" />
		</svg>
	);
}
