export const STATUS_FLOW = {
  web: ['backlog', 'todo', 'in_progress', 'review', 'done'],
  it_support: ['nowy', 'przypisany', 'w_trakcie', 'oczekuje_na_klienta', 'rozwiazany', 'zamkniety'],
  cctv: ['zgloszone', 'zaplanowane', 'w_trasie', 'na_miejscu', 'zakonczone', 'rozliczone'],
  other: ['backlog', 'todo', 'in_progress', 'review', 'done'],
};

export const STATUS_LABELS = {
  backlog: 'Backlog', todo: 'To do', in_progress: 'W trakcie', review: 'Review', done: 'Done',
  nowy: 'Nowy', przypisany: 'Przypisany', w_trakcie: 'W trakcie',
  oczekuje_na_klienta: 'Oczekuje na klienta', rozwiazany: 'Rozwiazany', zamkniety: 'Zamkniety',
  zgloszone: 'Zgloszone', zaplanowane: 'Zaplanowane', w_trasie: 'W trasie',
  na_miejscu: 'Na miejscu', zakonczone: 'Zakonczone', rozliczone: 'Rozliczone',
};
