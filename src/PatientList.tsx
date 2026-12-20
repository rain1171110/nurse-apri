import { CircularProgress } from "@mui/material";

import { useState } from "react";
import AddPatientForm from "./AddPatientForm";
import { useNavigate } from "react-router-dom";
import type { Patient } from "./types";
import type { FieldErrors } from "react-hook-form";
import type { PatientInput } from "./schema";
import { searchPatientsApi } from "./api/patientApi";
import { getErrorMessage } from "./api/apiError";

type PatientListProps = {
  patients: Patient[];
  isLoading: boolean;
  onErrorsChange: (errors: FieldErrors<PatientInput>) => void;
  addPatient: (patient: Omit<Patient, "id">) => Promise<Patient | undefined>;
};

export default function PatientList({
  patients,
  isLoading,
  onErrorsChange,
  addPatient,
}: PatientListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchRoomText, setSearchRoomText] = useState("");
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState("");

  const navigate = useNavigate();

  const addPatientSubmit = async (
    data: Omit<Patient, "id">,
  ): Promise<Patient | undefined> => {
    const savedPatient = await addPatient(data);
    if (!savedPatient) {
      return undefined;
    }
    return savedPatient;
  };

  const displayPatients = hasSearched ? searchResults : patients;
  const handleSearch = async (name: string, room: number) => {
    setIsSearching(true);
    setHasSearched(true);
    setSearchError("");
    try {
      const results = await searchPatientsApi(name, room, 1);
      setSearchResults(results);
    } catch (error) {
      setSearchError(getErrorMessage(error, "検索に失敗しました"));
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="container">
      {isLoading && (
        <div className="loading-container">
          <CircularProgress size={24} />
          <span className="loading-text">読み込み中...</span>
        </div>
      )}

      {!isLoading && (
        <section className="section">
          <div className="section-header">
            <h1 className="section-title">患者一覧</h1>
            <div className="section-actions">
              {!showAddForm && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setShowAddForm(true)}
                >
                  追加
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            aria-label="患者検索"
            placeholder="氏名で検索"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              if (event.target.value.trim()) {
                handleSearch(event.target.value, Number(searchRoomText));
              } else {
                setHasSearched(false);
                setSearchResults([]);
              }
            }}
          />
          <input
            type="text"
            aria-label="患者検索"
            placeholder="部屋番号で検索"
            value={searchRoomText}
            onChange={(event) => {
              setSearchRoomText(event.target.value);
              if (event.target.value.trim()) {
                handleSearch(searchText, Number(event.target.value));
              } else {
                setHasSearched(false);
                setSearchResults([]);
              }
            }}
          />
          <div className="item-list">
            {isSearching && <p>検索中…</p>}
            {!isSearching && displayPatients.length === 0 && (
              <>
                {searchError ? (
                  <div className="error">{searchError}</div>
                ) : (
                  <p>該当する患者がいません</p>
                )}
              </>
            )}
            {displayPatients.map((patient) => (
              <div
                className="card"
                key={patient.id}
                onClick={() => navigate(`/patient/${patient.id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="card-header">
                  <h2 className="card-title" style={{ margin: 0 }}>
                    {patient.room}号室 {patient.name}
                  </h2>
                </div>
              </div>
            ))}
          </div>

          <AddPatientForm
            patients={patients}
            showAddForm={showAddForm}
            setShowAddForm={setShowAddForm}
            onSubmit={addPatientSubmit}
            onErrorsChange={onErrorsChange}
          />
        </section>
      )}
    </div>
  );
}
