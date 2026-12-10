export interface Task {
    readonly id:number;
    title:string;
    done:boolean;
}

export type AddTaskResult = 
    | {status: "added"; task: Task}
    | {status: "duplicate"}
    | {status: "empty"};
