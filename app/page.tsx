import { useEffect, useState } from "react";
import { BsX } from "react-icons/bs";

type Item = {
    id: string;
    content: string;
    isComplete: boolean;
};

function useTodo() {
    const [list, setList] = useLocalStorage<Item[]>("todo", []);

    const hasCompleted = list.some((task) => task.isComplete);

    function handleAddTask(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const value = (formData.get("task") as string)?.trim();
        if (!value) return; // prevent adding empty tasks

        const id = crypto.randomUUID();

        setList((prev) => [...prev, { id, content: value, isComplete: false }]);

        e.currentTarget.reset();
    }

    function handleDeleteTask(id: string) {
        setList((prev) => prev.filter((el) => el.id !== id));
    }

    function handleCompleteTask(id: string) {
        setList((prev) =>
            prev.map((el) =>
                el.id === id ? { ...el, isComplete: !el.isComplete } : el,
            ),
        );
    }
    function handleClearComplete() {
        setList((prev) => prev.filter((el) => !el.isComplete));
    }

    return {
        hasCompleted,
        list,
        setList,
        handleAddTask,
        handleDeleteTask,
        handleCompleteTask,
        handleClearComplete,
    };
}

function useLocalStorage<T>(key: string, intialValue: T) {
    const [list, setList] = useState<T>(() => {
        try {
            const storage = localStorage.getItem(key);
            return storage ? JSON.parse(storage) : intialValue;
        } catch (error) {
            return intialValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(list));
        } catch (error) {
            console.log(error);
        }
    }, [key, list]);

    return [list, setList] as const;
}

export default function App() {
    const {
        handleAddTask,
        handleClearComplete,
        handleCompleteTask,
        handleDeleteTask,
        hasCompleted,
        list,
        setList,
    } = useTodo();

    return (
        <main className="max-w-md mx-auto bg-white shadow-lg rounded-lg overflow-hidden mt-16 p-8 flex flex-col gap-4 items-end">
            <h1 className="text-gray-800 font-bold text-3xl w-full">
                ToDo List
            </h1>

            <form
                onSubmit={handleAddTask}
                aria-label="Add task form"
                className="flex items-center border-b-2 border-teal-500 py-2 w-full"
            >
                <input
                    aria-label="Task name"
                    name="task"
                    className="appearance-none bg-transparent border-none w-full text-gray-700 mr-3 py-1 px-2 leading-tight focus:outline-none"
                    type="text"
                    placeholder="Add a task"
                />

                <button
                    type="submit"
                    className="flex-shrink-0 bg-teal-500 hover:bg-teal-700 transition-colors text-sm text-white py-2 px-4 rounded-2xl cursor-pointer"
                >
                    Add
                </button>
            </form>

            <ul className="divide-y divide-gray-200 w-full">
                {list.map((el) => (
                    <li className="py-4" key={el.id}>
                        <div className="flex items-center justify-between">
                            <label className="text-gray-900 flex items-center gap-2 grow">
                                <input
                                    type="checkbox"
                                    className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded cursor-pointer"
                                    checked={el.isComplete}
                                    onChange={() => handleCompleteTask(el.id)}
                                />
                                <span
                                    className={`text-lg font-medium ${
                                        el.isComplete ? "line-through" : ""
                                    }`}
                                >
                                    {el.content}
                                </span>
                            </label>

                            <button
                                onClick={() => handleDeleteTask(el.id)}
                                className="cursor-pointer text-gray-600 hover:scale-110 transition-transform"
                                aria-label="delete task"
                            >
                                <BsX className="size-7" />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            {hasCompleted && (
                <button
                    className="flex-shrink-0 bg-teal-500 hover:bg-teal-700 transition-colors text-sm text-white py-2 px-4 rounded-2xl cursor-pointer"
                    onClick={handleClearComplete}
                >
                    Clear complete
                </button>
            )}
        </main>
    );
}
