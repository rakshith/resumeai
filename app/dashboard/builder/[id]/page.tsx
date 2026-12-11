"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ResumeEditor } from "@/components/builder/ResumeEditor";
import { PageLoading, PageMessage } from "@/components/builder/PageState";
import { useSession } from "@/lib/backend/useSession";
import { getResume, type ResumeRow } from "@/lib/resume/store";

export default function BuilderPage() {
    const { id } = useParams<{ id: string }>();
    const session = useSession({ required: true });
    const [row, setRow] = useState<ResumeRow | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const res = await getResume(id);
        setError(res.error);
        if (res.error === null) setRow(res.data);
    }, [id]);

    useEffect(() => {
        if (session.status !== "signed-in") return;
        let live = true;
        getResume(id).then((res) => {
            if (!live) return;
            setError(res.error);
            if (res.error === null) setRow(res.data);
        });
        return () => {
            live = false;
        };
    }, [session.status, id]);

    let body: React.ReactNode;
    if (session.status === "unavailable") body = <PageMessage title="Can't reach the backend" body={session.message} />;
    else if (error) body = <PageMessage title="Couldn't open this resume" body={error} retry={load} />;
    else if (!row) body = <PageLoading label="Opening your resume…" />;
    else body = <ResumeEditor key={row.id} initial={row} />;

    return <DashboardLayout>{body}</DashboardLayout>;
}
