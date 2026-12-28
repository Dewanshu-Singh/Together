export function getOwnerTheme(username) {
  const isHimshri = username === 'himshri';

  if (isHimshri) {
    return {
      isPink: true,
      name: 'Himshri',
      sectionCard:
        'bg-[#170914]/85 border-pink-500/30 shadow-[0_12px_40px_-10px_rgba(236,72,153,0.22)]',
      avatarBox: 'bg-gradient-to-br from-pink-500/30 to-rose-600/30 border-pink-400/45',
      youBadge: 'bg-pink-500/20 text-pink-200 border-pink-400/35',
      statsBox: 'bg-pink-950/35 border-pink-500/20',
      progressTrack: 'bg-pink-950/70',
      progressFill: 'bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-400',
      taskRow:
        'bg-[#1f0c1b]/80 border-pink-500/20 hover:border-pink-400/50 hover:bg-[#260e21]/90',
      taskRowCompleted: 'bg-[#120710]/60 border-pink-500/10 opacity-65',
      checkboxChecked:
        'bg-gradient-to-br from-pink-500 to-rose-500 border-transparent text-white shadow-[0_0_12px_rgba(236,72,153,0.5)]',
      checkboxIdle: 'border-pink-400/50 hover:border-pink-300 bg-black/30',
      categoryTag: 'bg-pink-500/15 text-pink-200 border-pink-400/25',
      accentText: 'text-pink-300',
      calendarPill: 'bg-pink-500/20 text-pink-100 border border-pink-400/30',
      streakBox: 'bg-pink-500/15 border-pink-400/35 text-pink-200',
      highlightCard: 'bg-[#1b0a17]/85 border-pink-500/25',
    };
  }

  // Dewanshu: Dark & Green
  return {
    isPink: false,
    name: 'Dewanshu',
    sectionCard:
      'bg-[#07150f]/85 border-emerald-500/30 shadow-[0_12px_40px_-10px_rgba(16,185,129,0.22)]',
    avatarBox: 'bg-gradient-to-br from-emerald-500/30 to-teal-600/30 border-emerald-400/45',
    youBadge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    statsBox: 'bg-emerald-950/35 border-emerald-500/20',
    progressTrack: 'bg-emerald-950/70',
    progressFill: 'bg-gradient-to-r from-emerald-500 via-teal-400 to-green-400',
    taskRow:
      'bg-[#0b1f16]/80 border-emerald-500/20 hover:border-emerald-400/50 hover:bg-[#0e261b]/90',
    taskRowCompleted: 'bg-[#06110c]/60 border-emerald-500/10 opacity-65',
    checkboxChecked:
      'bg-gradient-to-br from-emerald-500 to-teal-500 border-transparent text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]',
    checkboxIdle: 'border-emerald-400/50 hover:border-emerald-300 bg-black/30',
    categoryTag: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25',
    accentText: 'text-emerald-300',
    calendarPill: 'bg-emerald-500/20 text-emerald-100 border border-emerald-400/30',
    streakBox: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
    highlightCard: 'bg-[#091a13]/85 border-emerald-500/25',
  };
}
