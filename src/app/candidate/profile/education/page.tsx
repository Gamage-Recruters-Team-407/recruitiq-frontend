"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import styles from "@/app/candidate/candidate-interactions.module.css";
import {
  GraduationCap,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Info,
  X,
  Search,
} from "lucide-react";

import {
  Button,
  Card,
  Input,
  Modal,
  ConfirmDialog,
} from "@/components/ui";

import { getStoredUser } from "@/features/auth/utils/session";
import type { AuthUser } from "@/features/auth/types";

type Education = {
  id: string;
  institution: string;
  qualification: string;
  field: string;
  year: string;
  gpa: string;
};

const emptyEducation: Education = {
  id: "",
  institution: "",
  qualification: "",
  field: "",
  year: "",
  gpa: "",
};

const qualificationOptions = [
  "G.C.E. Ordinary Level",
  "G.C.E. Advanced Level",
  "Certificate",
  "Diploma",
  "Higher Diploma",
  "Bachelor's degree",
  "Master's degree",
  "Doctorate",
  "Professional qualification",
  "Other",
];

const inputClass = "min-h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-normal outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function EducationPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [education, setEducation] = useState<Education[]>([]);
  const [form, setForm] = useState<Education>(emptyEducation);

  const [showDemo, setShowDemo] = useState(false);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<Education | null>(null);
  const editPanel = modalOpen && Boolean(form.id);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!editPanel) return;
    panelRef.current?.scrollIntoView({ block: "nearest" });
    panelRef.current?.focus({ preventScroll: true });
  }, [editPanel]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;

      try {
        const account = getStoredUser();
        setUser(account);

        if (account?.role === "JOB_SEEKER") {
          const saved = sessionStorage.getItem(
            `dev07-education-${account.id}`
          );

          if (saved) {
            const records = JSON.parse(saved);

            if (Array.isArray(records)) {
              setEducation(records);
            }
          }
        }
      } catch {
        setError("Unable to load educational qualifications.");
      } finally {
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  function updateField(key: keyof Education, value: string) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
  }

  function openAdd() {
    setForm({ ...emptyEducation });
    setError("");
    setModalOpen(true);
  }

  function openEdit(record: Education) {
    setForm({ ...record });
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm({ ...emptyEducation });
    setError("");
  }

  function saveRecords(records: Education[]) {
    if (!user || user.role !== "JOB_SEEKER" || !user.isActive || getStoredUser()?.id !== user.id) {
      setError("Please sign in as a candidate.");
      return false;
    }

    try {
      sessionStorage.setItem(
        `dev07-education-${user.id}`,
        JSON.stringify(records)
      );

      setEducation(records);
      return true;
    } catch {
      setError("Unable to save qualifications.");
      return false;
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentYear = new Date().getFullYear();

    if (
      !form.institution.trim() ||
      !form.qualification.trim() ||
      !form.field.trim() ||
      !form.year.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const year = Number(form.year);

    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear + 10
    ) {
      setError("Please enter a valid graduation year.");
      return;
    }

    const record: Education = {
      ...form,
      institution: form.institution.trim(),
      field: form.field.trim(),
      gpa: form.gpa.trim(),
      id: form.id || crypto.randomUUID(),
    };

    const updatedRecords = form.id
      ? education.map((item) =>
          item.id === form.id ? record : item
        )
      : [...education, record];

    if (saveRecords(updatedRecords)) {
      setMessage(
        form.id
          ? "Qualification updated successfully."
          : "Qualification added successfully."
      );

      setQuery("");
      closeModal();
    }
  }

  function handleDelete() {
    if (!deleteItem) return;

    const updatedRecords = education.filter(
      (item) => item.id !== deleteItem.id
    );

    if (saveRecords(updatedRecords)) {
      if (form.id === deleteItem.id) closeModal();
      setDeleteItem(null);
      setMessage("Qualification removed successfully.");
    }
  }

  const sortedEducation = [...education].sort(
    (a, b) => Number(b.year) - Number(a.year)
  );

  const visibleEducation = sortedEducation.filter(item =>
    [item.institution, item.qualification, item.field, item.year, item.gpa].some(value =>
      String(value || "").toLowerCase().includes(query.trim().toLowerCase())
    )
  );

  const educationForm = (
        <form onSubmit={handleSave} className={editPanel ? "space-y-4" : "flex min-h-0 flex-col"}>
          <div className={editPanel ? "space-y-3" : "min-h-0 space-y-3 overflow-y-auto overscroll-contain px-1 pb-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]"}>

          <Input
            className={inputClass + " h-10!"}
            label="Institution"
            required
            value={form.institution}
            placeholder="e.g. Open University of Sri Lanka"
            onChange={(event) =>
              updateField("institution", event.target.value)
            }
          />

          <label className="grid gap-1 text-sm font-medium">

            <span>Degree / qualification level <span aria-hidden="true" className="text-red-600">*</span></span>

            <select
              required
              value={form.qualification}
              onChange={(event) =>
                updateField("qualification", event.target.value)
              }
              className={inputClass}
            >

              <option value="">Select qualification</option>

              {qualificationOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}

            </select>

          </label>

          <Input
            className={inputClass + " h-10!"}
            label="Field of study"
            required
            value={form.field}
            placeholder="e.g. Software Engineering"
            onChange={(event) =>
              updateField("field", event.target.value)
            }
          />

          <div className={editPanel ? "grid gap-3" : "grid gap-3 sm:grid-cols-2"}>
            <Input
            className={inputClass + " h-10!"}
            label="Graduation year"
            type="text"
            required
            inputMode="numeric"
            maxLength={4}
            value={form.year}
            placeholder="YYYY"
            onChange={(event) =>
            updateField("year", event.target.value)}
          />

            <Input
            className={inputClass + " h-10!"}
              label="GPA / Honours"
              value={form.gpa}
              placeholder="Optional"
              onChange={(event) =>
                updateField("gpa", event.target.value)
              }
            />

          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <p className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">Required fields are marked *. Qualifications stay in this browser tab.</p>
          </div>
          <div className={"flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 pt-3 " + (editPanel ? "" : "mt-3")}>

            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>

            <Button type="submit">
              {form.id ? "Save changes" : "Add qualification"}
            </Button>

          </div>

        </form>
  );

  if (loading || !user || user.role !== "JOB_SEEKER" || !user.isActive) {
    return (
      <div className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${styles.content}`}>
        {loading ? (
          <p role="status">Loading...</p>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="mb-3 font-medium">Please sign in as a candidate.</p>
            <Link href="/login" className="text-sm font-semibold text-blue-700">Sign in</Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${styles.content}`}>
              {/* Page heading */}

              <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">

                <div>
                  <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <Link href="/candidate/dashboard" className="font-medium text-blue-700 underline-offset-2 hover:underline">Candidate portal</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Education</span>
                  </nav>

                  <h1 className="type-page-title mt-2">
                    Educational qualifications
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your degrees, diplomas and educational qualifications.
                  </p>
                </div>

                <Button leftIcon={<Plus />} onClick={openAdd} disabled={modalOpen}>
                  Add qualification
                </Button>

              </div>

              {message && (
                <div
                  role="status"
                  className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                  {message}
                </div>
              )}

              {error && !modalOpen && (
                <div
                  role="alert"
                  className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">

                <div className="min-w-0 space-y-4">
                  {sortedEducation.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="relative min-w-0 flex-1">
                      <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
                      <input type="search" aria-label="Search qualifications" placeholder="Search qualifications" value={query} onChange={event => setQuery(event.target.value)} className={inputClass + " pl-10"}/>
                    </div>
                    <span role="status" className="text-xs font-medium text-slate-600">{visibleEducation.length} of {sortedEducation.length} records</span>
                  </div>}
                  {sortedEducation.length > 0 && visibleEducation.length === 0 && <Card className="space-y-3 p-6 text-center"><h2 className="font-semibold">No matching qualifications</h2><p className="text-sm text-slate-500">Try another search term.</p><Button variant="outline" onClick={() => setQuery("")}>Clear search</Button></Card>}

                  {sortedEducation.length === 0 && showDemo && (
                    <Card className="space-y-3 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-semibold">Sample qualifications · Demo</h2>
                        <button type="button" className="text-xs font-semibold text-blue-700 hover:underline" onClick={() => setShowDemo(false)}>Hide demo</button>
                      </div>
                      <p className="text-xs text-slate-500">Examples only. They are not included in your saved qualifications.</p>
                      {[{ title: "BSc (Hons) in Software Engineering", school: "Example University", detail: "Graduated 2021 · GPA 3.62" }, { title: "G.C.E. Advanced Level — Physical Science", school: "Example College", detail: "Graduation year needs confirmation" }].map(item => (
                        <div key={item.title} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                          <div className="rounded-lg bg-blue-50 p-3 text-blue-600"><GraduationCap size={20} /></div>
                          <div><p className="font-semibold text-sm">{item.title} <span className="ml-1 rounded-full bg-purple-50 px-2 py-1 text-[10px] text-purple-700">Demo</span></p><p className="text-sm text-slate-500">{item.school}</p><p className="mt-1 text-xs text-slate-500">{item.detail}</p></div>
                        </div>
                      ))}
                    </Card>
                  )}
                  {sortedEducation.length === 0 ? (

                    <Card className="p-6 text-center shadow-sm sm:p-10">

                      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-xl bg-blue-50 text-blue-600">
                        <GraduationCap size={28} />
                      </div>

                      <h2 className="font-semibold">
                        No qualifications added yet
                      </h2>

                      <p className="mt-2 text-sm text-slate-500">
                        Add your educational qualifications to your profile.
                      </p>

                      <Button
                        className="mt-4"
                        leftIcon={<Plus />}
                        onClick={openAdd}
                        disabled={modalOpen}
                      >
                        Add qualification
                      </Button>
                      {!showDemo && <div className="mt-3"><button type="button" className="min-h-9 text-xs font-semibold text-blue-700 hover:underline" onClick={() => setShowDemo(true)}>Show demo examples</button></div>}

                    </Card>

                  ) : (

                    visibleEducation.map((item) => (
                      <Card key={item.id} className={`dev07-action-card p-5 shadow-sm ${editPanel && form.id === item.id ? "border-blue-400 ring-1 ring-blue-100" : ""}`}>

                        <div className="flex items-start gap-3">

                          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                            <GraduationCap size={22} />
                          </div>

                          <div className="min-w-0 flex-1">

                            <h2 className="text-base font-bold">
                              {item.qualification} — {item.field}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                              {item.institution}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                              {Number(item.year) > new Date().getFullYear() ? "Expected graduation:" : "Graduated:"} {item.year}
                            </p>

                            {item.gpa && (
                              <p className="mt-1 text-xs text-slate-500">
                                GPA / Honours: {item.gpa}
                              </p>
                            )}

                            <span className="mt-3 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                              Self-declared
                            </span>

                          </div>

                          <div className="flex gap-2">

                            <Button
                              size="sm"
                              variant="outline"
                              className="transition-colors hover:border-blue-300 hover:bg-blue-50"
                              aria-label="Edit qualification"
                              title="Edit qualification"
                              disabled={modalOpen}
                              onClick={() => openEdit(item)}
                            >
                              <Pencil size={15} />
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              className="transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                              aria-label="Delete qualification"
                              title="Delete qualification"
                              disabled={modalOpen}
                              onClick={() => setDeleteItem(item)}
                            >
                              <Trash2 size={15} />
                            </Button>

                          </div>

                        </div>

                      </Card>
                    ))

                  )}

                  {sortedEducation.length > 0 && <button
                    type="button"
                    disabled={modalOpen}
                    onClick={openAdd}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-white p-4 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    <Plus size={16} />
                    Add another qualification
                  </button>}

                  <Card className="p-5 shadow-sm">

                    <h2 className="mb-3 text-sm font-bold">
                      How your education is used
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-3">

                      <div>
                        <Sparkles size={20} className="mb-2 text-purple-600" />

                        <h3 className="text-xs font-bold">
                          Job matching
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Educational qualifications help match your profile with job requirements.
                        </p>
                      </div>

                      <div>
                        <GraduationCap size={20} className="mb-2 text-emerald-600" />

                        <h3 className="text-xs font-bold">
                          Accurate qualifications
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Keep your educational information accurate and up to date.
                        </p>
                      </div>

                      <div>
                        <Info size={20} className="mb-2 text-amber-600" />

                        <h3 className="text-xs font-bold">
                          Correct graduation dates
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          Provide valid graduation years for your qualifications.
                        </p>
                      </div>

                    </div>

                  </Card>

                </div>

                <aside className={editPanel ? "order-first space-y-4 xl:order-none" : "space-y-4"}>
                  {editPanel && (
                    <div ref={panelRef} tabIndex={-1} className="rounded-xl border border-blue-200 bg-white p-4 shadow-sm outline-none">
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2"><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><Pencil size={16}/></span><h2 className="font-semibold">Edit qualification</h2></div>
                        <Button variant="ghost" size="sm" onClick={closeModal} aria-label="Close edit panel"><X size={16}/></Button>
                      </div>
                      {educationForm}
                    </div>
                  )}

                  <Card className="p-5 shadow-sm">

                    <h2 className="text-sm font-bold">
                      Education summary
                    </h2>

                    <p className="mt-3 text-3xl font-bold text-[#101d36]">
                      {education.length}
                    </p>

                    <p className="text-xs text-slate-500">
                      Qualifications added
                    </p>

                  </Card>

                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">

                    <p className="flex items-start gap-2">
                      <Info className="mt-0.5 size-4 shrink-0" />

                      Qualifications are currently saved as a temporary frontend draft in this browser tab.
                    </p>

                  </div>

                </aside>

              </div>

      {/* Add and edit qualification modal */}

      <Modal
        open={modalOpen && !editPanel}
        onClose={closeModal}
        title={<span className="flex items-center gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><GraduationCap size={20}/></span>Add qualification</span>}
        className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden border border-slate-200 p-4 sm:p-5 [&>div:first-child]:shrink-0 [&>p]:shrink-0 [&>div:last-child]:flex [&>div:last-child]:min-h-0 [&>div:last-child]:flex-col"
        description="Enter your educational qualification details."
      >

        {educationForm}

      </Modal>

      {/* Delete confirmation */}

      <ConfirmDialog
        open={deleteItem !== null}
        title="Delete qualification?"
        description="Are you sure you want to remove this educational qualification from your profile?"
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        confirmLabel="Delete"
        danger
      />

    </div>
  );
}
