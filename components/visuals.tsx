export function Mark() {
  return <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#245741"/>
    <path d="M6.5 8.5c3.9 0 6.5 1.5 8.5 4.2v11.5c-2.4-2.5-5.2-3.6-8.5-3.6V8.5Z" fill="#F8F7EC"/>
    <path d="M17 13c2.3-2 5.1-3.6 8.5-4.5v12.1c-3.3 0-6.1 1.1-8.5 3.6V13Z" fill="#D6F29F"/>
    <path d="M20 7.1v4l4.7-5.4-4.7 1.4Z" fill="#D6F29F"/>
  </svg>;
}

const paths = {
  book: 'M3 5c2-1 5-1 7 1.5C12 4 15 4 17 5v10c-3-1-5-.5-7 1-2-1.5-4-2-7-1zM10 6.5V16',
  check: 'M4 10l4 4 8-8',
  info: 'M10 9v5m0-8v.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  rooms: 'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
  math: 'M3 3v14h14M5.5 13C9 13 12 11 16 5',
  chemistry: 'M7 3h6m-5 0v5l-4 7a1.5 1.5 0 0 0 1.3 2h9.4a1.5 1.5 0 0 0 1.3-2l-4-7V3M7 12h6',
  physics: 'M3 16h14M4 14c4-10 8-10 12 0',
  account: 'M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4.5 16v-1a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v1',
  menu: 'M4 5.5h12M4 10h12m-12 4.5h12',
  panel: 'M3 5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 17 5v10a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15zM8 3.5v13',
  logout: 'M9 3.5H4.5v13H9m3-10 3.5 3.5-3.5 3.5M8 10h7.5',
  close: 'm5 5 10 10M15 5 5 15',
  arrow: 'M3 10h13m-5-5 5 5-5 5',
  spark: 'M10 2l1.5 5.5L17 10l-5.5 1.5L10 18l-1.5-6.5L3 10l5.5-2.5L10 2Zm6 1v4m-2-2h4',
  flame: 'M11 2c2 3 .5 5 3 6.5.5-1.5.8-1.8 1.5-2.8C17 8 18 10 17.4 13a7.5 7.5 0 0 1-14.8-1.2c0-2.5 1.2-4.5 3-6.1C5.8 8 6.7 9 8 9c2.4-1.4 3.3-4 3-7Z',
  target: 'M17.5 9a7.5 7.5 0 1 1-6.6-6.5M14.4 10a4.4 4.4 0 1 1-4.3-4.4M10 10l6-6m.1-2.2L16 4l2.3-.1',
  compass: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z M7 13l1.4-4.6L13 7l-1.4 4.6L7 13Z',
  clock: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 6v4l2.5 1.7',
  chevron: 'm8 5 5 5-5 5',
  down: 'm5 8 5 5 5-5',
};

export function WorkspaceIcon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d={paths[name]} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
