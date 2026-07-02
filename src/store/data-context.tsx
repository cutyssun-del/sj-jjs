"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { availableYears } from "@/lib/aggregate";
import { DEMO_DATA } from "@/lib/demo-data";
import { parseWorkbook } from "@/lib/parse";
import type { AppData } from "@/lib/types";

const STORAGE_KEY = "sj-dashboard-v1";

type Source = "file" | "demo";

interface Persisted {
  data: AppData;
  fileName: string;
  loadedAt: string;
  source: Source;
}

/** File System Access API (Chrome/Edge) — TS 표준 타입에 없는 부분만 선언 */
type PickerHandle = FileSystemFileHandle & {
  queryPermission?: (opts: { mode: "read" | "readwrite" }) => Promise<PermissionState>;
  requestPermission?: (opts: { mode: "read" | "readwrite" }) => Promise<PermissionState>;
};
type PickerWindow = Window & {
  showOpenFilePicker?: (opts?: object) => Promise<PickerHandle[]>;
};

interface DataContextValue {
  ready: boolean;
  data: AppData | null;
  fileName: string;
  loadedAt: string;
  source: Source | null;
  year: number;
  years: number[];
  setYear: (y: number) => void;
  loading: boolean;
  error: string | null;
  fsSupported: boolean;
  canRefresh: boolean;
  loadFile: (file: File) => Promise<void>;
  openPicker: () => Promise<boolean>; // false → 미지원(폴백 input 사용)
  refresh: () => Promise<void>;
  loadDemo: () => void;
  clear: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted | null>(null);
  const [ready, setReady] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fsSupported, setFsSupported] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const handleRef = useRef<PickerHandle | null>(null);

  // 최초 로드: localStorage 복원 (데이터는 이 브라우저에만 저장됨)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPersisted(JSON.parse(raw) as Persisted);
    } catch {
      /* 손상된 캐시는 무시 */
    }
    setFsSupported("showOpenFilePicker" in window);
    setReady(true);
  }, []);

  const years = useMemo(
    () => (persisted ? availableYears(persisted.data) : []),
    [persisted]
  );

  // 데이터가 바뀌면 최신 연도로 자동 이동
  useEffect(() => {
    if (years.length && !years.includes(year)) setYear(years[0]);
  }, [years, year]);

  const save = useCallback((p: Persisted | null) => {
    setPersisted(p);
    try {
      if (p) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* 저장 실패(용량 등)해도 화면 동작에는 지장 없음 */
    }
  }, []);

  const loadFile = useCallback(
    async (file: File) => {
      setLoading(true);
      setError(null);
      try {
        const data = await parseWorkbook(await file.arrayBuffer());
        save({
          data,
          fileName: file.name,
          loadedAt: new Date().toLocaleString("ko-KR"),
          source: "file",
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "파일을 읽는 중 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    },
    [save]
  );

  const openPicker = useCallback(async (): Promise<boolean> => {
    const w = window as PickerWindow;
    if (!w.showOpenFilePicker) return false;
    try {
      const [handle] = await w.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: "Excel 파일",
            accept: {
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
            },
          },
        ],
      });
      handleRef.current = handle;
      setCanRefresh(true);
      await loadFile(await handle.getFile());
    } catch (e) {
      // 사용자가 선택 창을 닫은 경우는 무시
      if (!(e instanceof DOMException && e.name === "AbortError")) {
        setError("파일을 여는 중 오류가 발생했습니다.");
      }
    }
    return true;
  }, [loadFile]);

  const refresh = useCallback(async () => {
    const handle = handleRef.current;
    if (!handle) return;
    try {
      if (handle.requestPermission) {
        const perm = await handle.requestPermission({ mode: "read" });
        if (perm !== "granted") return;
      }
      await loadFile(await handle.getFile());
    } catch {
      setError("파일을 다시 읽지 못했습니다. 파일이 이동/삭제되었는지 확인해 주세요.");
    }
  }, [loadFile]);

  const loadDemo = useCallback(() => {
    setError(null);
    handleRef.current = null;
    setCanRefresh(false);
    save({
      data: DEMO_DATA,
      fileName: "데모 데이터",
      loadedAt: new Date().toLocaleString("ko-KR"),
      source: "demo",
    });
  }, [save]);

  const clear = useCallback(() => {
    handleRef.current = null;
    setCanRefresh(false);
    setError(null);
    save(null);
  }, [save]);

  const value: DataContextValue = {
    ready,
    data: persisted?.data ?? null,
    fileName: persisted?.fileName ?? "",
    loadedAt: persisted?.loadedAt ?? "",
    source: persisted?.source ?? null,
    year,
    years,
    setYear,
    loading,
    error,
    fsSupported,
    canRefresh,
    loadFile,
    openPicker,
    refresh,
    loadDemo,
    clear,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
