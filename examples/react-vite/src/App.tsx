import { useEffect, useState } from 'react';
import {
  Avatar,
  Badge,
  CheckboxWithLabel,
  FlatButton,
  Input,
  SegmentedControl,
  Switch,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  TextArea,
  useToast,
} from '@orvain/react';

const members = [
  { name: 'Maya Okafor', email: 'maya@example.com', role: 'Owner', intent: 'brand' },
  { name: 'Jonas Lindqvist', email: 'jonas@example.com', role: 'Editor', intent: 'neutral' },
  { name: 'Priya Raman', email: 'priya@example.com', role: 'Viewer', intent: 'neutral' },
] as const;

export function App() {
  const { toast } = useToast();
  const [theme, setTheme] = useState('light');
  const [name, setName] = useState('Northwind Dashboard');
  const [description, setDescription] = useState('Weekly reporting for the product team.');
  const [visibility, setVisibility] = useState('private');
  const [notify, setNotify] = useState(true);
  const [archive, setArchive] = useState(false);

  // Orvain themes are switched with a data-theme attribute on <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Project settings</h1>
          <p className="lead">Manage how this project looks and who can see it.</p>
        </div>
        <div className="theme">
        <SegmentedControl
          size="sm"
          aria-label="Theme"
          items={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          value={theme}
          onValueChange={setTheme}
        />
        </div>
      </header>

      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          toast({ title: 'Settings saved', description: `${name} is up to date.`, intent: 'success' });
        }}
      >
        <Input label="Project name" optional={false} value={name} onValueChange={setName} />
        <TextArea label="Description" variant="v1" hideCounter value={description} onValueChange={setDescription} />
        <SegmentedControl
          label="Visibility"
          items={[
            { value: 'private', label: 'Private' },
            { value: 'team', label: 'Team' },
            { value: 'public', label: 'Public' },
          ]}
          value={visibility}
          onValueChange={setVisibility}
        />
        <Switch
          labelLayout="beside"
          label="Email me about activity"
          subLabel="A short summary when something changes."
          checked={notify}
          onCheckedChange={setNotify}
        />
        <CheckboxWithLabel
          label="Archive this project"
          subLabel="Hidden from the sidebar, still readable."
          checked={archive}
          onCheckedChange={setArchive}
        />
        <div className="actions">
          <FlatButton type="submit" label="Save" size="md" leftIcon={false} rightIcon={false} />
        </div>
      </form>

      <section>
        <h2>Members</h2>
        <Table mobileLayout="cards">
          <TableRow header>
            <TableHeaderCell label="Member" showCheckbox={false} sorting={false} />
            <TableHeaderCell label="Role" showCheckbox={false} sorting={false} />
          </TableRow>
          {members.map((m) => (
            <TableRow key={m.email}>
              <TableCell
                columnLabel="Member"
                title={m.name}
                description={m.email}
                leading={<Avatar variant="text" size={40} name={m.name} />}
              />
              <TableCell columnLabel="Role" bodyText={<Badge label={m.role} intent={m.intent} appearance="tint" size="sm" />} />
            </TableRow>
          ))}
        </Table>
      </section>

      <footer className="footer">
        Built with the free Orvain UI components ·{' '}
        <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·{' '}
        <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
      </footer>
    </main>
  );
}
