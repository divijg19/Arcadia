import { For } from "solid-js";

export default function EngineStack(props: { layers: readonly string[] }) {
	return (
		<div class="engines-surface-box">
			<p class="type-math">stack</p>
			<ol class="engine-stack">
				<For each={props.layers}>{(layer) => <li>{layer}</li>}</For>
			</ol>
		</div>
	);
}
