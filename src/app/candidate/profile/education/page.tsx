"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CandidateLayout } from "@/app/candidate/CandidateLayout";
import {
  GraduationCap,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Info,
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

export default function EducationPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [education, setEducation] = useState<Education[]>([]);
  const [form, setForm] = useState<Education>(emptyEducation);

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState<Education | null>(null);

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
    if (!user || user.role !== "JOB_SEEKER") {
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

      closeModal();
    }
  }

  function handleDelete() {
    if (!deleteItem) return;

    const updatedRecords = education.filter(
      (item) => item.id !== deleteItem.id
    );

    if (saveRecords(updatedRecords)) {
      setDeleteItem(null);
      setMessage("Qualification removed successfully.");
    }
  }

  const sortedEducation = [...education].sort(
    (a, b) => Number(b.year) - Number(a.year)
  );

  return (
    <CandidateLayout user={user} loading={loading}>
      {loading ? (
            <Card className="p-5">
              <p role="status">Loading qualifications...</p>
            </Card>
          ) : !user || user.role !== "JOB_SEEKER" ? (
            <Card className="space-y-3 p-5">
              <h2 className="font-bold">Sign in as a candidate</h2>

              <Link
                href="/login"
                className="text-sm font-semibold text-blue-600"
              >
                Go to login
              </Link>
            </Card>
          ) : (
            <>

              {/* Page heading */}

              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">

                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Candidate portal / Education
                  </p>

                  <h1 className="text-2xl font-bold tracking-tight text-[#101d36]">
                    Educational qualifications
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your degrees, diplomas and educational qualifications.
                  </p>
                </div>

                <Button leftIcon={<Plus />} onClick={openAdd}>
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

                <div className="space-y-4">

                  {sortedEducation.length === 0 ? (

                    <Card className="p-10 text-center">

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
                      >
                        Add qualification
                      </Button>

                    </Card>

                  ) : (

                    sortedEducation.map((item) => (
                      <Card key={item.id} className="p-5">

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
                              Graduated: {item.year}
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
                              aria-label="Edit qualification"
                              onClick={() => openEdit(item)}
                            >
                              <Pencil size={15} />
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              aria-label="Delete qualification"
                              onClick={() => setDeleteItem(item)}
                            >
                              <Trash2 size={15} />
                            </Button>

                          </div>

                        </div>

                      </Card>
                    ))

                  )}

                  <button
                    type="button"
                    onClick={openAdd}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-white p-4 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    <Plus size={16} />
                    Add another qualification
                  </button>

                  <Card className="p-5">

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

                <aside className="space-y-4">

                  <Card className="p-5">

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

            </>
          )}
      {/* Add and edit qualification modal */}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={form.id ? "Edit qualification" : "Add qualification"}
        description="Enter your educational qualification details."
      >

        <form onSubmit={handleSave} className="space-y-4">

          <Input
            label="Institution"
            required
            value={form.institution}
            placeholder="e.g. Open University of Sri Lanka"
            onChange={(event) =>
              updateField("institution", event.target.value)
            }
          />

          <label className="grid gap-1 text-sm font-medium">

            Degree / qualification level *

            <select
              required
              value={form.qualification}
              onChange={(event) =>
                updateField("qualification", event.target.value)
              }
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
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
            label="Field of study"
            required
            value={form.field}
            placeholder="e.g. Software Engineering"
            onChange={(event) =>
              updateField("field", event.target.value)
            }
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input 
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
              label="GPA / Honours"
              value={form.gpa}
              placeholder="Optional"
              onChange={(event) =>
                updateField("gpa", event.target.value)
              }
            />

          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">

            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>

            <Button type="submit">
              {form.id ? "Save changes" : "Add qualification"}
            </Button>

          </div>

        </form>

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

    </CandidateLayout>
  );
}
