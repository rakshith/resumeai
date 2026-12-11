"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageLoading, PageMessage } from "@/components/builder/PageState";
import { useSession } from "@/lib/backend/useSession";
import { createResume } from "@/lib/resume/store";
import { getTemplate } from "@/lib/resume/templates";
import { readPreferences } from "@/lib/preferences";

/** Creates a blank resume (?template=<id>, else the default from Settings) and opens it in the builder. */
function NewResume() {
    const router = useRouter();
    const params = useSearchParams();
    const session = useSession({ required: true });
    const [error, setError] = useState<string | null>(null);
    const started = useRef(false);

    async function create() {
        setError(null);
        const template = getTemplate(params.get("template") ?? readPreferences().defaultTemplate);
        const res = await createResume({ templateId: template.id, title: "Untitled resume" });
        if (res.error !== null) setError(res.error);
        else router.replace(`/dashboard/builder/${res.data.id}`);
    }

    useEffect(() => {
        if (session.status === "signed-in" && !started.current) {
            started.current = true;
            create();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session.status]);

    if (session.status === "unavailable") return <PageMessage title="Can't reach the backend" body={session.message} />;
    if (error) return <PageMessage title="Couldn't start a new resume" body={error} retry={create} />;
    return <PageLoading label="Starting a new resume…" />;
}

export default function NewResumePage() {
    return (
        <DashboardLayout>
            <Suspense fallback={<PageLoading />}>
                <NewResume />
            </Suspense>
        </DashboardLayout>
    );
}
