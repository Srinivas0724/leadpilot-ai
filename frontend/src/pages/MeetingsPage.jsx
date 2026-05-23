import { useEffect, useState } from "react";

export default function MeetingsPage() {
  const [meetings, setMeetings]   = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId]   = useState(null);

  const [form, setForm] = useState({
    title: "", time: "", owner: "", agenda: "",
  });
  const [editForm, setEditForm]   = useState({});
  const [notesMap, setNotesMap]   = useState({});

  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    loadMeetings();
  }, []);

  const loadMeetings = async () => {
    try {
      const res  = await fetch(`${API}/meetings`);
      const data = await res.json();
      setMeetings(data.meetings || data);
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- ADD ----------------
  const addMeeting = async () => {
    if (!form.title || !form.time) return;
    await fetch(`${API}/meetings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", time: "", owner: "", agenda: "" });
    loadMeetings();
  };

  // ---------------- TOGGLE ----------------
  const toggleExpand = (id) => {
    if (editingId) return;
    setExpandedId(expandedId === id ? null : id);
  };

  // ---------------- EDIT ----------------
  const startEdit = (m) => {
    setEditingId(m.id);
    setExpandedId(m.id);
    setEditForm({ title: m.title, time: m.time, owner: m.owner, agenda: m.agenda });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const updateMeeting = async (id) => {
    await fetch(`${API}/meetings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setEditingId(null);
    loadMeetings();
  };

  // ---------------- DELETE ----------------
  const deleteMeeting = async (id) => {
    if (!window.confirm("Delete this meeting?")) return;
    await fetch(`${API}/meetings/${id}`, { method: "DELETE" });
    loadMeetings();
  };

  // ---------------- NOTES ----------------
  const saveNotes = async (id) => {
    await fetch(`${API}/meetings/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notesMap[id] }),
    });
    loadMeetings();
  };

  return (
    <div className="space-y-6">

      {/* ADD MEETING */}
      <div className="bg-white p-5 rounded-2xl shadow space-y-4">
        <h2 className="text-xl font-semibold">Schedule Meeting</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <input
            className="border p-3 rounded-xl"
            placeholder="Meeting Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="border p-3 rounded-xl"
            placeholder="Time (e.g. 2025-06-01 10:00)"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
          />
          <input
            className="border p-3 rounded-xl"
            placeholder="Owner"
            value={form.owner}
            onChange={(e) => setForm({ ...form, owner: e.target.value })}
          />
          <input
            className="border p-3 rounded-xl"
            placeholder="Agenda"
            value={form.agenda}
            onChange={(e) => setForm({ ...form, agenda: e.target.value })}
          />
        </div>
        <button
          onClick={addMeeting}
          className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-3 rounded-xl"
        >
          Add Meeting
        </button>
      </div>

      {/* MEETING LIST */}
      <div className="space-y-4">
        {meetings.map((m) => {
          const isOpen    = expandedId === m.id;
          const isEditing = editingId  === m.id;

          return (
            <div key={m.id} className="bg-white rounded-2xl shadow overflow-hidden">

              {/* HEADER */}
              <div
                onClick={() => toggleExpand(m.id)}
                className="p-5 flex justify-between items-center cursor-pointer hover:bg-slate-50"
              >
                <div>
                  <h3 className="text-lg font-semibold">{m.title}</h3>
                  <p className="text-sm text-gray-500">{m.time} | {m.owner}</p>
                </div>
                <span className="text-xl">{isOpen ? "▲" : "▼"}</span>
              </div>

              {/* CONTENT */}
              {isOpen && (
                <div className="p-5 pt-0 border-t">
                  {isEditing ? (
                    <>
                      {["title","time","owner","agenda"].map((field) => (
                        <input
                          key={field}
                          className="border p-3 rounded-xl w-full mb-2"
                          placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                          value={editForm[field] || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, [field]: e.target.value })
                          }
                        />
                      ))}
                      <div className="flex gap-3 mt-2">
                        <button
                          onClick={() => updateMeeting(m.id)}
                          className="bg-purple-700 text-white px-4 py-2 rounded-xl"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="bg-gray-300 px-4 py-2 rounded-xl"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600 mb-3">Agenda: {m.agenda}</p>
                      <textarea
                        className="border p-3 rounded-xl w-full"
                        rows="4"
                        placeholder="Add meeting notes..."
                        value={notesMap[m.id] ?? m.notes ?? ""}
                        onChange={(e) =>
                          setNotesMap({ ...notesMap, [m.id]: e.target.value })
                        }
                      />
                      <div className="flex gap-3 mt-3">
                        <button
                          onClick={() => saveNotes(m.id)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-xl"
                        >
                          Save Notes
                        </button>
                        <button
                          onClick={() => startEdit(m)}
                          className="bg-yellow-500 text-white px-4 py-2 rounded-xl"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteMeeting(m.id)}
                          className="bg-red-500 text-white px-4 py-2 rounded-xl"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
