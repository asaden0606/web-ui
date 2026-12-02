import type { DateTime } from "luxon";

export interface BbsEdit {
  text: string;
  file1: File | undefined;
  file2: File | undefined;
  file3: File | undefined;
}

export interface BBSEditResponseResponse {
  text: string;
  attachFile1: string;
  attachFile2: string;
  attachFile3: string;
}

export interface BBSEditThreadResponse {
  text: string;
  attachFile1: string;
  attachFile2: string;
  attachFile3: string;
}

export interface BBSListItem {
  threadId: number;
  requestKind: string;
  title: string;
  status: string;
  resNum: number | null;
  userName: string | null;
  updateTime: DateTime | null;
}

export interface BBSResponse {
  responseNo: number;
  text: string;
  createTime: DateTime;
  postUserId: number;
  userName: string;
  attachFile1?: string;
  attachFile2?: string;
  attachFile3?: string;
}

export interface BBSThread {
  threadId: number;
  requestKind: string;
  postUserId: number;
  title: string;
  text: string;
  status: string;
  userName: string;
  createTime: DateTime;
  attachFile1: string;
  attachFile2: string;
  attachFile3: string;
  responses: BBSResponse[];
}
