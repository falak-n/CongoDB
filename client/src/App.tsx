import { useCallback, useEffect, useState } from "react";
import {
  getHealth,
  getRoles,
  getSkillPath,
  getSimilarRoles,
  isDatabaseError,
  type Role,
  type SkillPathResult,
  type SimilarRole,
} from "./api/client";
import { Layout } from "./components/Layout";
import { RoleSelector } from "./components/RoleSelector";
import { LoadingState } from "./components/LoadingState";
import { EmptyState } from "./components/EmptyState";
import { ErrorState } from "./components/ErrorState";
import {
  SkillGapPanel,
  PathVisualization,
  CourseList,
  SimilarRolesPanel,
} from "./components/Results";

export default function App() {
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [fromRole, setFromRole] = useState("");
  const [toRole, setToRole] = useState("");
  const [pathResult, setPathResult] = useState<SkillPathResult | null>(null);
  const [similarRoles, setSimilarRoles] = useState<SimilarRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingPath, setLoadingPath] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      await getHealth();
      setDbConnected(true);
    } catch {
      setDbConnected(false);
    }
  }, []);

  const loadRoles = useCallback(async () => {
    setLoadingRoles(true);
    setRolesError(null);
    try {
      const data = await getRoles();
      setRoles(data);
      setDbConnected(true);
    } catch (err) {
      if (isDatabaseError(err)) {
        setDbConnected(false);
        setRolesError(
          "Cannot connect to CognoDB. Make sure your database is running and credentials are configured."
        );
      } else {
        setRolesError("Failed to load roles. Please try again.");
      }
    } finally {
      setLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    loadRoles();
  }, [checkHealth, loadRoles]);

  const handleExplore = async () => {
    if (!fromRole || !toRole) return;

    setLoadingPath(true);
    setError(null);
    setPathResult(null);
    setSimilarRoles([]);

    try {
      const [path, similar] = await Promise.all([
        getSkillPath(fromRole, toRole),
        getSimilarRoles(fromRole),
      ]);
      setPathResult(path);
      setSimilarRoles(similar);
    } catch (err) {
      if (isDatabaseError(err)) {
        setDbConnected(false);
        setError(
          "Database is unreachable. Please check your CognoDB instance and try again."
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    } finally {
      setLoadingPath(false);
    }
  };

  const canExplore = fromRole && toRole && fromRole !== toRole && !loadingPath;

  return (
    <Layout dbConnected={dbConnected}>
      <section className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Plan your next career move
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Select your current role and a target role to discover the skills you
          need, the learning path between them, and recommended courses — all
          powered by graph traversals in CognoDB.
        </p>
      </section>

      {rolesError && (
        <div className="mb-6">
          <ErrorState
            title="Connection Error"
            message={rolesError}
            onRetry={loadRoles}
          />
        </div>
      )}

      <div className="card mb-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <RoleSelector
            label="Current Role"
            value={fromRole}
            roles={roles}
            onChange={setFromRole}
            disabled={loadingRoles || !!rolesError}
          />
          <RoleSelector
            label="Target Role"
            value={toRole}
            roles={roles}
            onChange={setToRole}
            disabled={loadingRoles || !!rolesError}
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            className="btn-primary"
            onClick={handleExplore}
            disabled={!canExplore}
          >
            {loadingPath ? "Exploring..." : "Explore Path"}
          </button>
          {fromRole && toRole && fromRole === toRole && (
            <p className="text-sm text-amber-600">
              Please select different roles.
            </p>
          )}
        </div>
      </div>

      {loadingRoles && <LoadingState message="Loading roles..." />}

      {loadingPath && <LoadingState message="Traversing the skill graph..." />}

      {error && (
        <ErrorState
          title="Query Failed"
          message={error}
          onRetry={handleExplore}
        />
      )}

      {!loadingPath && !error && !pathResult && !loadingRoles && !rolesError && (
        <EmptyState
          title="Select roles to get started"
          description="Choose your current role and a target role above, then click Explore Path to see your personalized skill gap analysis."
          icon="path"
        />
      )}

      {pathResult && !loadingPath && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 rounded-xl bg-brand-50 px-5 py-4">
            <div className="flex-1">
              <p className="text-sm text-brand-600">Career transition</p>
              <p className="text-lg font-semibold text-brand-900">
                {pathResult.fromRole.name}{" "}
                <span className="mx-2 font-normal text-brand-400">&rarr;</span>{" "}
                {pathResult.toRole.name}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SkillGapPanel
              missingSkills={pathResult.missingSkills}
              prerequisiteChain={pathResult.prerequisiteChain}
            />
            <SimilarRolesPanel similarRoles={similarRoles} />
          </div>

          <PathVisualization
            pathSteps={pathResult.pathSteps}
            fromRoleName={pathResult.fromRole.name}
            toRoleName={pathResult.toRole.name}
          />

          <CourseList courses={pathResult.recommendedCourses} />
        </div>
      )}
    </Layout>
  );
}
