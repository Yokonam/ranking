const normalize = (text: string): string => text.normalize('NFKC').toLowerCase().trim();

export class Search {
  init(): void {
    const form = document.querySelector<HTMLFormElement>('[data-js="search"]');
    if (!form) return;

    const input = form.querySelector<HTMLInputElement>('input[type="search"]');
    const items = [...document.querySelectorAll<HTMLElement>('[data-js="search-item"]')];
    const empty = document.querySelector<HTMLElement>('[data-js="search-empty"]');
    if (!input || !empty) return;

    const filter = () => {
      const query = normalize(input.value);
      let count = 0;
      items.forEach((item) => {
        const matched = normalize(item.dataset.search ?? '').includes(query);
        item.hidden = !matched;
        if (matched) count += 1;
      });
      empty.hidden = count > 0;
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      filter();
    });
    input.addEventListener('input', filter);
  }
}
