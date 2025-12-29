(() => {
	const SELECTED = "ldk-selected";
	const STORAGE_KEY = "ldk-lastIndex";

	let nodes = [];
	let idx = 0;

	const update = () => {
		nodes = [...document.querySelectorAll("li[ld-bookmark-item]")];
		if (!nodes.length) return;

		const saved = +localStorage.getItem(STORAGE_KEY) || 0;
		idx = Math.min(saved, nodes.length - 1);
		highlight();
	};

	const highlight = () => {
		nodes.forEach((n) => n.classList.remove(SELECTED));
		const target = nodes[idx];
		if (!target) return;
		target.classList.add(SELECTED);
		target.scrollIntoView({ block: "nearest", behavior: "smooth" });
		localStorage.setItem(STORAGE_KEY, idx);
	};

	const open = (newTab = false) => {
		const a = nodes[idx]?.querySelector("a[href^='http']");
		if (!a) return;
		if (newTab) {
			window.open(a.href, "_blank");
		} else {
			window.location = a.href;
		}
	};

	const tagSearch = () => {
		const search = document.querySelector("input[name='q']");
		if (!search) return;
		search.focus();
		search.value = "#";
		search.setSelectionRange(1, 1);
	};

	const keyMap = {
		j: () => {
			if (idx < nodes.length - 1) {
				++idx;
				highlight();
			}
		},
		k: () => idx > 0 && (--idx, highlight()),
		ArrowDown() {
			keyMap.j();
		},
		ArrowUp() {
			keyMap.k();
		},
		o: () => open(true),
		t: tagSearch,
		"/": () => document.querySelector("input[name='q']")?.focus(),
		Escape: () => document.activeElement?.blur(),
	};

	const onKey = (e) => {
		// Ignore if typing in an input
		if (/input|textarea/i.test(e.target.tagName)) return;
		const fn = keyMap[e.key];
		if (fn) {
			e.preventDefault();
			fn();
		}
	};

	document.addEventListener("keydown", onKey);
	update();

	// Linkding is a SPA; re-scan when the list changes
	const obs = new MutationObserver(update);
	obs.observe(document.body, { childList: true, subtree: true });
})();
