import type { Role } from "../api/client";

interface RoleSelectorProps {
  label: string;
  value: string;
  roles: Role[];
  onChange: (roleId: string) => void;
  disabled?: boolean;
}

export function RoleSelector({
  label,
  value,
  roles,
  onChange,
  disabled,
}: RoleSelectorProps) {
  const grouped = roles.reduce<Record<string, Role[]>>((acc, role) => {
    if (!acc[role.category]) acc[role.category] = [];
    acc[role.category].push(role);
    return acc;
  }, {});

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        className="select-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Select a role...</option>
        {Object.entries(grouped).map(([category, categoryRoles]) => (
          <optgroup key={category} label={category}>
            {categoryRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
