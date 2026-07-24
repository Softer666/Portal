const STATUS_FLOW = {
  web: ['backlog', 'todo', 'in_progress', 'review', 'done'],
  it_support: ['nowy', 'przypisany', 'w_trakcie', 'oczekuje_na_klienta', 'rozwiazany', 'zamkniety'],
  cctv: ['zgloszone', 'zaplanowane', 'w_trasie', 'na_miejscu', 'zakonczone', 'rozliczone'],
  other: ['backlog', 'todo', 'in_progress', 'review', 'done'],
};

function defaultStatusFor(projectType) {
  return STATUS_FLOW[projectType][0];
}

function isValidStatus(projectType, status) {
  return STATUS_FLOW[projectType].includes(status);
}

module.exports = { STATUS_FLOW, defaultStatusFor, isValidStatus };
