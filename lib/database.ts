import type { Project, SavedSession } from "@/types";

const DB_NAME = "traceback";
const DB_VERSION = 2;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDatabase(): Promise<IDBDatabase> {
    if (dbPromise) return dbPromise;

    dbPromise= new Promise<IDBDatabase>((resolve, reject) => {
        if (typeof indexedDB === "undefined") {
            reject(new Error("This browser does not support IndexedDB, so nothing will be saved."));
            return;
        }
        const request= indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db= request.result;
            if (event.oldVersion < 1){
                const projects = db.createObjectStore("projects", { keyPath: "id" });
                projects.createIndex("updatedAt", "updatedAt");

                const sessions = db.createObjectStore("sessions", { keyPath: "id" });
                sessions.createIndex("projectId", "projectId");
                sessions.createIndex("createdAt", "createdAt");
            }
            if (event.oldVersion < 2) {
                const projects = request.transaction!.objectStore("projects");
                if (projects.indexNames.contains("updateAt")) {
                    projects.deleteIndex("updateAt");
                }
                if (!projects.indexNames.contains("updatedAt")) {
                    projects.createIndex("updatedAt", "updatedAt");
                }
            }
        };

        request.onsuccess = () => {
            const db = request.result;
            db.onversionchange = () => db.close();
            resolve(db);
        };
        request.onerror = () => reject(toFriendlyError(request.error));
        request.onblocked = () => 
            reject(new Error("The database is busy in another tab. Close other TRACEBACK tabs and reload."));
    });
    dbPromise.catch(() => {
        dbPromise =null;
    });
    return dbPromise;
}

function toFriendlyError(error: DOMException | null): Error {
    if (error?.name === "QuotaExceededError"){
        return new Error ("Browser storage is full. Delete some old sessions and try again.");
    }
    return new Error(error?.message ?? "Unknown database error.");
}

async function inStore<T> (
    storeName: "projects" | "sessions",
    mode: IDBTransactionMode,
    makeRequest: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T>{
    const db = await openDatabase();
    return new Promise<T>((resolve, reject) =>{
        const tx = db.transaction(storeName, mode);
        const request = makeRequest(tx.objectStore(storeName));
        tx.oncomplete = () => resolve(request.result);
        tx.onerror = () => reject(toFriendlyError(tx.error));
        tx.onabort = () => reject(toFriendlyError(tx.error));
    });
}

export async function getAllProjects(): Promise<Project[]> {
    const projects = await inStore<Project[]>("projects", "readonly", (s)=> s.getAll());
    return projects.sort((a,b) => a.createdAt - b.createdAt);
}

export async function saveProject(project: Project): Promise<void>{
    await inStore("projects", "readwrite", (s) => s.put(project));
}

export async function getSessionsForProject(projectId: string): Promise<SavedSession[]> {
    const sessions = await inStore<SavedSession[]>("sessions", "readonly", (s) =>
        s.index("projectId").getAll(projectId),
    );
    return sessions.sort((a,b) => b.createdAt - a.createdAt);
}

export async function saveSession(session: SavedSession): Promise<void> {
    await inStore("sessions", "readwrite", (s) => s.put(session));
}

export async function deleteSession(id: string): Promise<void> {
    await inStore("sessions", "readwrite", (s) => s.delete(id));
}

export async function deleteProject(projectId: string): Promise<void> {
    const db = await openDatabase();
    return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(["projects", "sessions"], "readwrite");
        tx.objectStore("projects").delete(projectId);
        const sessions = tx.objectStore("sessions");
        const cursorRequest = sessions.index("projectId").openKeyCursor(IDBKeyRange.only(projectId));
        cursorRequest.onsuccess = () => {
            const cursor = cursorRequest.result;
            if (cursor) {
                sessions.delete(cursor.primaryKey);
                cursor.continue();
            }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(toFriendlyError(tx.error));
        tx.onabort = () => reject(toFriendlyError(tx.error));
    });
}