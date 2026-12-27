import axios from "axios";
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({ post: jest.fn() }));

test('a user can edit the name for a new resume', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /Resume Builder/i })).toBeInTheDocument();
  const name = screen.getByPlaceholderText('Your name');
  fireEvent.change(name, { target: { value: 'Alex' } });
  expect(name).toHaveValue('Alex');
});

test('a local draft is editable and sends no request', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Full name"), {target:{value:"Sample Person"}});
  fireEvent.change(screen.getByLabelText("Email address"), {target:{value:"sample@example.org"}});
  fireEvent.click(screen.getByText("Create local draft"));
  const draft = screen.getByLabelText("Edit resume draft");
  expect(draft.value).toContain("Sample Person");
  fireEvent.change(draft,{target:{value:""}});
  expect(draft).toBeInTheDocument();
  fireEvent.change(draft,{target:{value:"Changed"}});
  expect(draft).toHaveValue("Changed");
  expect(screen.getByText("1 word in draft")).toBeInTheDocument();
  expect(axios.post).not.toHaveBeenCalled();
});

test("AI failure retains the draft and excludes contact fields from the request", async () => {
  const previous = process.env.REACT_APP_API_URL;
  process.env.REACT_APP_API_URL = "https://example.invalid";
  try {
    axios.post.mockRejectedValueOnce(new Error("offline"));
    render(<App />);
    for (const [label, value] of [["Full name","Alex"], ["Email address","alex@example.org"], ["Phone number","12345678"], ["Skills","Python"]]) {
      fireEvent.change(screen.getByLabelText(label), {target:{value}});
    }
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByText("Request AI draft"));
    await screen.findByText(/AI assistance is unavailable/);
    const payload = JSON.stringify(axios.post.mock.calls[0][1]);
    expect(payload).toContain("Python");
    expect(payload).not.toMatch(/Alex|alex@example|12345678/);
    expect(screen.getByLabelText("Edit resume draft").value).toContain("alex@example.org");
  } finally {
    if (previous === undefined) delete process.env.REACT_APP_API_URL;
    else process.env.REACT_APP_API_URL = previous;
  }
});
