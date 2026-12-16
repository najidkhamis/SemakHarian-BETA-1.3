import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Upload } from 'lucide-react';
import { TopBar } from './TopBar';
import { ActivityImage } from './ActivityImage';
import { DailyTask, FamilyProfile } from '../types';
import { PHOTO_PRESETS } from '../data/initialTasks';

interface CheckInFormScreenProps {
  task: DailyTask;
  activeChild: FamilyProfile;
  childrenList: FamilyProfile[];
  onBack: () => void;
  onSubmitCheckIn: (
    taskId: string,
    photoUrl: string,
    note: string,
    submittedByName: string
  ) => void;
}

const QUICK_NOTES = [
  'Sudah siap dengan kemas!',
  'Alhamdulillah, selesai!',
  'Saya sudah siapkan semuanya.',
];

export function CheckInFormScreen({
  task,
  activeChild,
  childrenList,
  onBack,
  onSubmitCheckIn,
}: CheckInFormScreenProps) {
  const [submittedByName, setSubmittedByName] = useState<string>(
    task.completedByName ?? activeChild.name
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string>(
    task.photoUrl || task.defaultPhotoUrl
  );
  const [note, setNote] = useState<string>(
    task.note ?? task.defaultNotePlaceholder
  );
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSubmittedByName(task.completedByName ?? activeChild.name);
    setNameError(null);
    setPhotoUrl(task.photoUrl || task.defaultPhotoUrl);
    setNote(task.note ?? task.defaultNotePlaceholder);
    setIsSubmitted(false);
    setShowPhotoPicker(false);
    setUploadError(null);
  }, [task, activeChild.name]);

  useEffect(() => {
    if (!isSubmitted) return;
    const timer = window.setTimeout(() => {
      onBack();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [isSubmitted, onBack]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Sila pilih fail gambar yang sah.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        setShowPhotoPicker(false);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isSubmitted) return;
    const cleanName = submittedByName.trim();
    if (!cleanName) {
      setNameError('Sila nyatakan nama anda sebelum menghantar daftar masuk.');
      return;
    }
    setNameError(null);
    const trimmedNote = note.trim() || task.defaultNotePlaceholder;
    setIsSubmitted(true);
    onSubmitCheckIn(task.id, photoUrl, trimmedNote, cleanName);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <TopBar
        title={task.title}
        showBack
        onBack={onBack}
        rightLabel={`Mod Anak · ${submittedByName.trim() || activeChild.name}`}
        rightIsStaticBadge
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-6 flex flex-col justify-between">
        <form
          id="checkin-form"
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <section
            aria-label="Pratonton Gambar"
            className="lg:col-span-7 flex flex-col gap-3"
          >
            <div className="relative bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
              <ActivityImage
                src={photoUrl}
                alt={`Gambar aktiviti: ${task.title}`}
                className="w-full h-64 sm:h-72 lg:h-80 object-cover block"
              />
              <button
                type="button"
                onClick={() => setShowPhotoPicker((prev) => !prev)}
                className="absolute bottom-4 right-4 min-h-[44px] flex items-center gap-2 bg-surface-container-lowest/95 text-on-surface border border-outline-variant rounded-xl px-4 py-2 text-sm font-medium hover:bg-surface-container-low active:scale-95 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Camera className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>Tukar Gambar</span>
              </button>
            </div>

            {showPhotoPicker && (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-on-surface">
                    Pilih atau muat naik gambar
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed text-xs font-semibold hover:brightness-95 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Muat Naik Fail</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </div>

                {uploadError && (
                  <p className="text-xs text-error font-medium">{uploadError}</p>
                )}

                <div className="grid grid-cols-4 gap-2">
                  {PHOTO_PRESETS.map((preset) => {
                    const selected = photoUrl === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPhotoUrl(preset.url);
                          setShowPhotoPicker(false);
                        }}
                        className={`flex flex-col gap-1 text-left rounded-lg overflow-hidden border transition-all p-1 ${
                          selected
                            ? 'border-primary bg-primary-fixed/40'
                            : 'border-outline-variant bg-surface hover:bg-surface-container-low'
                        }`}
                      >
                        <ActivityImage
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-14 object-cover rounded"
                        />
                        <span className="text-[11px] font-medium text-on-surface truncate w-full px-0.5">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <section
            aria-label="Maklumat Daftar Masuk"
            className="lg:col-span-5 flex flex-col justify-between gap-5"
          >
            {/* Required Name Field */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="checkin-child-name"
                className="text-sm font-medium text-on-surface"
              >
                Nama anak yang daftar masuk
              </label>
              <input
                id="checkin-child-name"
                type="text"
                required
                value={submittedByName}
                onChange={(e) => {
                  setSubmittedByName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="Nyatakan nama anda..."
                className="w-full h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant text-base text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              {nameError && (
                <p className="text-xs text-error font-medium">{nameError}</p>
              )}
              {childrenList.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {childrenList.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => {
                        setSubmittedByName(child.name);
                        setNameError(null);
                      }}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                        submittedByName.trim() === child.name
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="activity-note"
                  className="text-sm font-medium text-on-surface"
                >
                  Apa yang sedang dibuat?
                </label>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {task.scheduledTime}
                </span>
              </div>
              <textarea
                id="activity-note"
                name="activity-note"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tulis catatan ringkas untuk ibu bapa..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-4 text-base text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
              />

              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_NOTES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setNote(phrase)}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/60 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitted}
                className={`w-full h-14 rounded-xl font-semibold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSubmitted
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-primary text-on-primary hover:bg-primary-container'
                }`}
              >
                {isSubmitted ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>Daftar Masuk Berjaya</span>
                  </>
                ) : (
                  <span>
                    {task.completed ? 'Simpan Kemaskini' : 'Hantar Daftar Masuk'}
                  </span>
                )}
              </button>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
}
