import type { User } from "../domain/types";

interface Props {
  users: User[];
  currentUserId: string;
  onChange: (userId: string) => void;
}

export const RoleSwitcher = ({ users, currentUserId, onChange }: Props) => {
  return (
    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <span style={{ fontWeight: 600 }}>Acting as:</span>
      <select
        value={currentUserId}
        onChange={(e) => onChange(e.target.value)}
        data-testid="role-switcher"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} — [{u.roles.join(", ")}]
          </option>
        ))}
      </select>
    </label>
  );
};
