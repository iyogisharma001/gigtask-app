import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getFirebaseDb } from '../../core/config/firebase';
import { mapFirebaseError } from '../../core/errors/AppError';
import type { Task, TaskInput } from '../../domain/entities/Task';
import { fromFirestoreTask, toFirestoreTask } from '../mappers/taskMapper';

export class FirebaseTaskDataSource {
  private tasksCollection(userId: string) {
    return collection(getFirebaseDb(), 'users', userId, 'tasks');
  }

  private taskDoc(userId: string, taskId: string) {
    return doc(getFirebaseDb(), 'users', userId, 'tasks', taskId);
  }

  async getTasks(userId: string): Promise<Task[]> {
    try {
      const q = query(this.tasksCollection(userId), orderBy('dueDate', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) =>
        fromFirestoreTask(
          docSnap.id,
          userId,
          docSnap.data() as Record<string, unknown>
        )
      );
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async getTask(userId: string, taskId: string): Promise<Task | null> {
    try {
      const snapshot = await getDoc(this.taskDoc(userId, taskId));
      if (!snapshot.exists()) return null;
      return fromFirestoreTask(
        snapshot.id,
        userId,
        snapshot.data() as Record<string, unknown>
      );
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async createTask(userId: string, input: TaskInput): Promise<Task> {
    try {
      const now = new Date().toISOString();
      const payload = {
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        priority: input.priority,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      const ref = await addDoc(this.tasksCollection(userId), payload);
      return {
        id: ref.id,
        userId,
        ...payload,
      };
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async updateTask(
    userId: string,
    taskId: string,
    updates: Partial<TaskInput> & { completed?: boolean }
  ): Promise<void> {
    try {
      const payload = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(this.taskDoc(userId, taskId), payload);
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    try {
      await deleteDoc(this.taskDoc(userId, taskId));
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async restoreTask(userId: string, task: Task): Promise<void> {
    try {
      await setDoc(this.taskDoc(userId, task.id), toFirestoreTask(task));
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }
}
