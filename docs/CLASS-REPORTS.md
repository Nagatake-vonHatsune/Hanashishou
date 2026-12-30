# Students, class records and reports

Sam, 29 Dec 2026: «create a device based profile so say I teach three students two Malay and one English at different levels I can switch profiles for each student and
the profiles can generate a progress report and it also tracks what was done covered and taught, mistakes etc for each session / class as my class report record (a brief
with a detailed option), and a way to export as excel or PDF». The same as in Kata-Kata (its docs/CLASS-REPORTS.md has the full list of draft wording).

## For the teacher

1. Home → 👥 at the top → **Add a student**: name, language, level. After that 👤 at the top of Home says whose turn it is: tap it, then tap another student, and the app is
   theirs (Sam, 30 Dec 2026: «Add the quick switch»). If a class is on, it asks to end it first, so the record stays with its own student.
2. **Start class** on the student's row. A bar at the top shows whose class it is and for how long. Teach as usual: every screen counts by itself.
3. **End class** on the bar. Add a note and what to do next time, choose Brief or Detailed and the report's language, then PDF or Excel.
4. The student's page (**Classes and reports**) has every class and the progress report.
5. A class in Kata-Kata too? On its record press **Add to Kata-Kata / Hanashishou**. The first time you say whose it is; after that it finds the student by itself.

Records live in the browser of this device: clearing the browser's data clears them. After a class, its page says when it is in no saved copy yet, with a button that saves
**a copy of all students** there and then.

## What counts

- Focus rounds, lessons and emails, First steps, stories, role-plays, free talk, games, quizzes, kana, exam practice, mixed and mock tests: the time, what was gone through, the
  answers and the mistakes go into the class record.
- In **class view** (Record switch off) a wrong answer joins the student's own «Redo my mistakes»; a right one changes nothing, because the teacher helped. An answer the teacher
  only shows is «gone through», not answered. The other screens count for the student as in any practice.
- With no class on, nothing is recorded and everything is as before. A class lesson or a quick class starts recording by itself when a student is in use; on the device's own
  profile («Me») nothing is recorded unless you press Start class. A class nobody ended closes itself where it stopped, after 90 minutes; an empty one is not kept.

## The reminder to save a copy

Sam, 30 Dec 2026: «Add the backup reminder».

- A card on a class's page and on the list of students says how many classes are in no saved copy yet, with **Save a copy of all students** on it. Saving (or sharing) the copy ends it;
  closing the share sheet does not. A class whose note is changed after the copy counts again. It never stands in the way of ending a class, the note or the report.
- Only the classes taught in this app count: one that came over from the other app is in that app's own copy. A device without students never sees it.
- The list says when the last copy was saved. Whether the file is still where it was put, the app cannot know.
- `src/classrecord/copied.ts` (the same in both apps): what the last copy held is kept on the device as a fingerprint of each class (`copied`, beside the students).

## Homework sets

Sam, 29 Dec 2026: «And add homework sets».

- On a class's page: a set from that class's mistakes. On the student's page: a set from the mistakes of all their classes. Mistakes put right later in the class are left out;
  at most 12 mistakes, the most often missed first. One language to a set: the one taught last.
- Each mistake gives up to two questions: first to recognise it (choose, fill the gap with what was said in class as the other option, or put the words in order), then to
  produce it (write it from its meaning, or put the class's mistake right).
- **Worksheet (PDF)**: numbered questions with lines to write on, and the answers on the last page. **Send to the student**: a link that opens the set in the app on the student's own
  phone, also if they have never opened the app. **Do it here**: the same set on this device.
- The student sees their score, can do the missed ones again, and can send the result to the teacher as a line of text. Nothing of it is saved or sent by itself.
- The link holds the questions and answers after the `#`, and no name or student id. The questions are made from the class record alone (`src/classrecord/homework.ts`, drawn by
  `homeworkscreen.ts`), so a set needs nothing of the teacher's device. Tests: `tests/unit/homework.test.ts` and the students screen test.

## How it is made

- `src/store/students.ts`: the students. The learner in use is the ordinary profile (`src/store`); the others are kept whole in a second database, `hanashishou-students`, on the
  device. The device's own learner is `me`, so a device that never adds a student is as it was. How the app looks and sounds (`DEVICE_SETTINGS`) stays with the device. A switch
  writes both profiles down first and is finished at the next start if the tab closes in the middle.
- **Progress out and back** (Sam, 30 Dec 2026): a student's page saves their progress in a file; on their own device they load it in Settings (Backup and restore), and the file they
  save there is opened again under 👥 Students. `src/store/merge.ts` makes two copies of one learner into one, as Kata-Kata's `mergeStates` does: what either side has is kept, the one
  used last or the better result wins, counts take the larger and never the sum, so the same file twice changes nothing. A mistake cleared on one side only comes back from the other.
  The file is the ordinary backup with the name and the student's ids beside it (`student`), so old files load. It is matched by id, then by a name only one student has; otherwise the
  teacher says whose it is, and the names are shown when they differ. `takeProgress` keeps what was there for one undo. It holds no class records, since those carry the teacher's
  notes. Tests: `tests/unit/progress-file.test.ts` and the students screen test.
- `src/classlog/`: the class being taught (`index.ts`), questions as items of the record (`items.ts`), which screen counts as what (`screens.ts`: a new screen that teaches
  something calls `useClassActivity`), and the progress report's facts (`report.ts`).
- `src/classrecord/`: **the same files as in Kata-Kata** (copy the folder whole when it changes): the record, the link and file between the apps, the words, and the reports drawn on
  screen, in PDF and in Excel, without a library and with empty file properties (Sam's rule for files).
- `src/screens/Students.tsx`: the screens and the bar. The ⚑ flag never sends anything of them.
- Between the apps the class goes after the `#` of the address, which a browser never sends to a server, with the student's id and never the name; the receiving page takes it out of the
  address at once. On an iPhone, apps opened from the Home Screen keep a storage of their own that a link does not reach: use the class file.
- Tests: `tests/unit/students.test.ts`, `tests/e2e/students.mjs`, the a11y screens `students`, `student`, `class-report`.

The Japanese and Malay wording is a draft until a native speaker has read it.
