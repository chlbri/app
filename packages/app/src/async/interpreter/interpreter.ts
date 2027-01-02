export type {
  Interpreter as AsyncInterpreter,
  InterpreterFrom as AsyncInterpreterFrom,
  Interpreter_F as AsyncInterpreter_F,
  Interpreter,
  InterpreterFrom,
  Interpreter_F,
  Interpreter as SyncInterpreter,
  InterpreterFrom as SyncInterpreterFrom,
  Interpreter_F as SyncInterpreter_F,
} from '../../sync/interpreter/interpreter';

export {
  interpret,
  interpret as interpretAsync,
  interpret as interpretSync,
} from '../../sync/interpreter/interpreter';
