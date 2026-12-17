export function IconLibrary() {
  return (
    <svg className="symbol-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <symbol id="i-up" viewBox="0 0 24 24">
        <path d="M7 17 17 7M7 7h10v10" />
      </symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24">
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </symbol>
      <symbol id="i-down" viewBox="0 0 24 24">
        <path d="m6 9 6 6 6-6" />
      </symbol>
      <symbol id="i-pin" viewBox="0 0 24 24">
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </symbol>
      <symbol id="i-chat" viewBox="0 0 24 24">
        <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L4 20.5l1.2-3.9A8.5 8.5 0 1 1 20.5 11.8Z" />
        <path
          d="M9 8.2c-.7 0-1.2.6-1.2 1.3 0 2.6 3.1 5.6 5.6 5.6.8 0 1.4-.6 1.4-1.3l-2-1-1 .9c-1.1-.5-1.9-1.3-2.4-2.4l.8-.9-1.2-2.2Z" />
      </symbol>
      <symbol id="i-truck" viewBox="0 0 24 24">
        <path d="M15 17h-5m-5 0H2V5h13v12m0-8h4l3 3v5h-2" />
        <circle cx="7.5" cy="17.5" r="2.5" />
        <circle cx="17.5" cy="17.5" r="2.5" />
      </symbol>
      <symbol id="i-shop" viewBox="0 0 24 24">
        <path
          d="M4 10v10h16V10M2 7l2-4h16l2 4v3a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0V7Zm7 13v-5h6v5" />
      </symbol>
      <symbol id="i-list" viewBox="0 0 24 24">
        <path d="M8 5H5v16h14V5h-3m-7-2h6v5H9zm0 9h6m-6 4h6" />
      </symbol>
      <symbol id="i-grid" viewBox="0 0 24 24">
        <path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z" />
      </symbol>
      <symbol id="i-search" viewBox="0 0 24 24">
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="m15 15 5 5" />
      </symbol>
      <symbol id="i-menu" viewBox="0 0 24 24">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </symbol>
      <symbol id="i-close" viewBox="0 0 24 24">
        <path d="m6 6 12 12M18 6 6 18" />
      </symbol>
      <symbol id="i-plus" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14" />
      </symbol>
      <symbol id="i-minus" viewBox="0 0 24 24">
        <path d="M5 12h14" />
      </symbol>
      <symbol id="i-check" viewBox="0 0 24 24">
        <path d="m5 12 4 4L19 6" />
      </symbol>
      <symbol id="i-clock" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </symbol>
      <symbol id="i-phone" viewBox="0 0 24 24">
        <path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2.3 2A18 18 0 0 1 4 5.3 2 2 0 0 1 6 3Z" />
      </symbol>
      <symbol id="i-instagram" viewBox="0 0 24 24">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </symbol>
      <symbol id="i-ruler" viewBox="0 0 24 24">
        <path d="m3 17 14-14 4 4L7 21zM10 10l2 2m1-5 2 2m-8 4 2 2" />
      </symbol>
      <symbol id="i-copy" viewBox="0 0 24 24">
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M16 4H6a2 2 0 0 0-2 2v10" />
      </symbol>
    </svg>
  );
}

export function Icon({ name }) {
  return <svg aria-hidden="true" focusable="false"><use href={`#i-${name}`} /></svg>;
}
