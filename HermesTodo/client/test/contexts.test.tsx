// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";

import { App } from "../src/App";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: status === 204 ? undefined : { "content-type": "application/json" }
  });
}

const stamp = "2026-10-25T08:00:00.000Z";
const travelList = {
  id: "travel-list",
  name: "出国旅行",
  icon: "compass",
  color: "#8CAABA",
  sortOrder: 0,
  sceneCount: 1,
  taskCount: 1,
  incompleteCount: 1,
  createdAt: stamp,
  updatedAt: stamp
};
const travel = {
  id: "travel-id",
  name: "旅行",
  icon: "suitcase",
  color: "#EEB0A8",
  sortOrder: 0,
  listId: travelList.id,
  incompleteCount: 1,
  createdAt: stamp,
  updatedAt: stamp
};
const baseTask = {
  notes: "",
  priority: "medium",
  dueAt: null,
  completedAt: null,
  contextId: travel.id,
  parentTaskId: null,
  repeatInterval: "none",
  repeatRule: "",
  createdAt: stamp,
  updatedAt: stamp,
  subtasks: []
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("lists and scenes interface", () => {
  test("creates and edits a top-level list with its own crest", async () => {
    window.history.replaceState({}, "", "/");
    const lists = [{ ...travelList }];
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const path = String(input);
      if (path === "/api/session") return jsonResponse({ authenticated: true });
      if (path === "/api/lists" && (!init?.method || init.method === "GET")) return jsonResponse(lists);
      if (path === "/api/lists" && init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        const created = { ...travelList, ...body, id: "work-list", sortOrder: 1, sceneCount: 0, taskCount: 0, incompleteCount: 0 };
        lists.push(created);
        return jsonResponse(created, 201);
      }
      if (path === "/api/lists/work-list" && init?.method === "PATCH") {
        Object.assign(lists[1]!, JSON.parse(String(init.body)));
        return jsonResponse(lists[1]);
      }
      throw new Error(`Unexpected request: ${init?.method ?? "GET"} ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);

    const list = await screen.findByRole("list", { name: "场景列表" });
    expect(list).toHaveClass("context-grid");
    expect(list).toHaveTextContent(/^出国旅行$/);
    expect(screen.getByRole("link", { name: "出国旅行" }).querySelector("img")).toHaveAttribute("data-crest", "harbor");
    expect(screen.queryByRole("button", { name: "编辑场景" })).not.toBeInTheDocument();
    const more = screen.getByRole("button", { name: "更多操作 出国旅行" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "删除场景" })).not.toBeInTheDocument();
    await user.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group", { name: "出国旅行 更多场景操作" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "编辑场景" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "复制场景内容" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "一键勾选" })).toBeEnabled();
    await user.keyboard("{Escape}");
    expect(more).toHaveFocus();
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    await user.click(screen.getByRole("button", { name: "删除场景" }));
    expect(screen.getByRole("alertdialog", { name: "删除场景？" })).toHaveTextContent("任务不会删除");
    await user.click(screen.getByRole("button", { name: "取消" }));

    const quickName = screen.getByLabelText("快速新建场景");
    expect(quickName).toHaveAttribute("placeholder", "新建场景，例如出国旅行");

    await user.click(screen.getByRole("button", { name: "添加场景" }));
    expect(await screen.findByRole("dialog", { name: "新建场景" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^(阶梯|酒馆|港湾|营地|巨菇|古树|洞窟|浮岛|巨龙|吊桥|神殿|月门)$/ })).toHaveLength(12);
    expect(screen.getByRole("group", { name: "场景图标" })).toHaveTextContent(/^$/);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "取消" }));

    await user.type(quickName, "工作项目");
    await user.click(screen.getByRole("button", { name: "添加场景" }));
    expect(await screen.findByRole("link", { name: /工作项目/ })).toBeInTheDocument();
    const createCall = fetchMock.mock.calls.find(([request, init]) => request === "/api/lists" && init?.method === "POST");
    expect(JSON.parse(String(createCall?.[1]?.body))).toMatchObject({ name: "工作项目", icon: "stairs", color: "#555555" });

    await user.click(screen.getByRole("button", { name: "更多操作 工作项目" }));
    await user.click(screen.getByRole("button", { name: "编辑场景" }));
    expect(screen.getByRole("group", { name: "场景图标" })).toHaveTextContent(/^$/);
    await user.click(screen.getByRole("button", { name: "浮岛" }));
    expect(screen.getByRole("button", { name: "浮岛" })).toHaveAttribute("aria-pressed", "true");
    const name = screen.getByLabelText("场景名称");
    await user.clear(name);
    await user.type(name, "客户项目");
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect((await screen.findByRole("link", { name: "客户项目" })).querySelector("img")).toHaveAttribute("data-crest", "island");
  });

  test("allows scrolling before a long press and commits a dragged scene only on release", async () => {
    const lists = [travelList, { ...travelList, id: "work", name: "拍摄", sortOrder: 1 }];
    const orders: string[][] = [];
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      if (input === "/api/session") return jsonResponse({ authenticated: true });
      if (input === "/api/lists") return jsonResponse(lists);
      if (input === "/api/lists/reorder") {
        orders.push(JSON.parse(String(init?.body)).orderedIds);
        lists.reverse();
        return jsonResponse({ ok: true });
      }
      throw new Error("Unexpected request " + input);
    });
    render(<App />);
    const link = await screen.findByRole("link", { name: "出国旅行" });
    const cards = screen.getAllByRole("listitem");
    cards.forEach((card, index) => vi.spyOn(card, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(index * 150, 0, 140, 180)));
    const start = { touches: [{ clientX: 60, clientY: 80 }] };
    fireEvent.touchStart(link, start);
    expect(fireEvent.touchMove(link, { touches: [{ clientX: 60, clientY: 40 }] })).toBe(true);
    fireEvent.touchEnd(link);
    fireEvent.touchStart(link, start);
    await waitFor(() => expect(cards[0]).toHaveClass("list-card-dragging"));
    fireEvent.touchMove(link, { touches: [{ clientX: 210, clientY: 80 }] });
    expect(orders).toEqual([]);
    fireEvent.touchEnd(link);
    await waitFor(() => expect(orders).toEqual([["work", "travel-list"]]));
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("拍摄");
  });

  test("moves a scene without dragging and rolls back a failed reorder", async () => {
    window.history.replaceState({}, "", "/");
    const lists = [travelList, { ...travelList, id: "work", name: "拍摄", sortOrder: 1 }];
    let order: string[] = [];
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      if (input === "/api/session") return jsonResponse({ authenticated: true });
      if (input === "/api/lists") return jsonResponse(lists);
      if (input === "/api/lists/reorder") {
        order = JSON.parse(String(init?.body)).orderedIds;
        return jsonResponse({ error: { message: "未保存" } }, 507);
      }
      throw new Error("Unexpected request " + input);
    });
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "更多操作 出国旅行" }));
    expect(screen.getByRole("button", { name: "上移" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "下移" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("未保存");
    expect(order).toEqual(["work", "travel-list"]);
    expect(screen.getAllByRole("button", { name: /^更多操作 / })[0]).toHaveAccessibleName("更多操作 出国旅行");
  });

  test("confirms bulk completion and toggles the whole list back to incomplete", async () => {
    window.history.replaceState({}, "", "/");
    const state = { ...travelList, taskCount: 2, incompleteCount: 2 };
    let completed = false;
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const path = String(input);
      if (path === "/api/session") return jsonResponse({ authenticated: true });
      if (path === "/api/lists" && (!init?.method || init.method === "GET")) return jsonResponse([{ ...state }]);
      if (path === "/api/lists/travel-list/complete" && init?.method === "POST") {
        completed = !completed;
        state.incompleteCount = completed ? 0 : state.taskCount;
        return jsonResponse({ updatedCount: state.taskCount, completed });
      }
      throw new Error(`Unexpected request: ${init?.method ?? "GET"} ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);

    const more = await screen.findByRole("button", { name: "更多操作 出国旅行" });
    await user.click(more);
    await user.click(screen.getByRole("button", { name: "一键勾选" }));
    expect(screen.getByRole("alertdialog", { name: "一键勾选全部待办？" })).toHaveTextContent("全部待办标记为完成");
    expect(fetchMock.mock.calls.filter(([path, init]) => path === "/api/lists/travel-list/complete" && init?.method === "POST")).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "确认全部完成" }));
    expect(await screen.findByText("已全部标为完成，共 2 项")).toBeInTheDocument();

    await user.click(more);
    await user.click(screen.getByRole("button", { name: "一键勾选" }));
    expect(screen.getByRole("alertdialog", { name: "全部恢复为未完成？" })).toHaveTextContent("恢复为未完成");
    await user.click(screen.getByRole("button", { name: "确认恢复未完成" }));
    expect(await screen.findByText("已全部恢复为未完成，共 2 项")).toBeInTheDocument();

    expect(fetchMock.mock.calls.filter(([path, init]) => path === "/api/lists/travel-list/complete" && init?.method === "POST")).toHaveLength(2);
  });

  test("keeps scene deletion behind confirmation and returns its tasks to inbox", async () => {
    window.history.replaceState({}, "", "/lists/travel-list");
    const contexts = [{ ...travel }];
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const path = String(input);
      if (path === "/api/session") return jsonResponse({ authenticated: true });
      if (path === "/api/lists") return jsonResponse([travelList]);
      if (path === "/api/contexts?listId=travel-list") return jsonResponse(contexts);
      if (path === "/api/tasks?sort=createdAt") return jsonResponse([{ ...baseTask, id:"flight", title:"确认航班", isCompleted:false }]);
      if (path === "/api/contexts/travel-id" && init?.method === "DELETE") {
        contexts.splice(0);
        return jsonResponse(null, 204);
      }
      throw new Error(`Unexpected request: ${init?.method ?? "GET"} ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);

    const group = await screen.findByRole("button", { name: "旅行" });
    expect(document.querySelector(".scene-banner img")).toHaveAttribute("src",expect.stringContaining("/panoramas/harbor.webp"));
    expect(group).toHaveAttribute("aria-expanded","true");
    expect(screen.getByRole("button", {name:"确认航班"})).toBeInTheDocument();
    await user.click(group);
    expect(screen.queryByRole("button",{name:"确认航班"})).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "更多操作 旅行" }));
    await user.click(screen.getByRole("button", { name: "编辑分类" }));
    expect(screen.queryByText("罗盘")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "取消" }));
    await user.click(screen.getByRole("button", { name: "更多操作 旅行" }));
    await user.click(screen.getByRole("button", { name: "删除分类" }));
    const dialog = screen.getByRole("alertdialog", { name: "删除分类？" });
    expect(dialog).toHaveTextContent("分类内的任务不会删除，会移入独立的待办清单");
    await user.click(screen.getByRole("button", { name: "确认删除" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "旅行" })).not.toBeInTheDocument());
  });

  test("copies the todo format and quick-adds without a due date", async () => {
    window.history.replaceState({}, "", "/contexts/travel-id");
    const tasks = [
      { ...baseTask, id: "open", title: "确认航班", isCompleted: false },
      { ...baseTask, id: "done", title: "预订酒店", isCompleted: true, completedAt: stamp }
    ];
    const writeText = vi.fn(async () => undefined);
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const path = String(input);
      if (path === "/api/session") return jsonResponse({ authenticated: true });
      if (path === "/api/contexts") return jsonResponse([travel]);
      if (path.startsWith("/api/tasks") && (!init?.method || init.method === "GET")) return jsonResponse(tasks);
      if (path === "/api/tasks" && init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        const created = { ...baseTask, ...body, id: "new", isCompleted: false, subtasks: [] };
        tasks.push(created);
        return jsonResponse(created, 201);
      }
      throw new Error(`Unexpected request: ${init?.method ?? "GET"} ${path}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<App />);

    await screen.findByText("确认航班");
    await user.click(screen.getByRole("button", { name: "复制待办" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("【旅行】\n○ 确认航班\n● 预订酒店"));

    await user.type(screen.getByLabelText("快速添加分类任务"), "购买转换插头");
    await user.click(screen.getByRole("button", { name: "添加" }));
    await waitFor(() => {
      const post = fetchMock.mock.calls.find(([request, init]) => request === "/api/tasks" && init?.method === "POST");
      expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({
        title: "购买转换插头",
        contextId: "travel-id",
        dueAt: null
      });
    });
  });

  test("opens top-level lists at root and keeps scenes one level below", async () => {
    window.history.replaceState({}, "", "/");
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const path = String(input);
      if (path === "/api/session") return jsonResponse({ authenticated: true });
      if (path === "/api/lists") return jsonResponse([travelList]);
      throw new Error(`Unexpected request: ${path}`);
    }));
    render(<App />);
    expect(await screen.findByRole("heading", { name: /我的场景/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "场景目录" })).toBeInTheDocument();
    expect(await screen.findByRole("list", { name: "场景列表" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "待办清单" })).toHaveAttribute("href", "/inbox");
    expect(screen.getByRole("link", { name: /出国旅行/ })).toHaveAttribute("href", "/lists/travel-list");
  });
});
