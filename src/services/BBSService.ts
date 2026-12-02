import ServiceBase from "./ServiceBase";
import type {
  BBSEditResponseResponse,
  BBSEditThreadResponse,
  BBSListItem,
  BBSResponse,
  BBSThread,
} from "../types/bbs";

export class BBSService extends ServiceBase {
  async getThreads(kind: string, status: string): Promise<BBSListItem[]> {
    return this.getParam<BBSListItem[]>("bbs/threads", { kind, status });
  }

  async editBody(
    threadId: string,
    text: string,
    file1: string,
    file2: string,
    file3: string,
    overrideFile1: File | undefined,
    overrideFile2: File | undefined,
    overrideFile3: File | undefined
  ) {
    return this.postFile<BBSEditThreadResponse>("bbs/edit-body", {
      threadId,
      text,
      file1,
      file2,
      file3,
      overrideFile1,
      overrideFile2,
      overrideFile3,
    });
  }

  async deleteThread(threadId: string) {
    return this.postWithParams("bbs/delete", {
      threadId: threadId,
    });
  }

  async editHeader(threadId: string, title: string, status: string, requestKind: string) {
    return this.postWithParams("bbs/edit-header", {
      threadId,
      title,
      status,
      requestKind,
    });
  }

  async editResponse(
    threadId: string,
    responseNo: number,
    text: string,
    file1?: string,
    file2?: string,
    file3?: string,
    overrideFile1?: File,
    overrideFile2?: File,
    overrideFile3?: File
  ) {
    return this.postFile<BBSEditResponseResponse>("bbs/response/edit", {
      threadId,
      responseNo,
      text: text,
      file1,
      file2,
      file3,
      overrideFile1,
      overrideFile2,
      overrideFile3,
    });
  }

  async deleteResponse(threadId: string | number, responseNo: number) {
    return this.postWithParams("bbs/response/delete", {
      threadId,
      responseNo,
    });
  }

  async getDetailThread(threadId: string) {
    const resp = await this.getParam<BBSThread>("bbs/detail", {
      threadId,
    });

    if (!resp.text) {
      resp.text = "";
    }

    if (!resp.title) {
      resp.title = "";
    }

    return resp;
  }

  async addResponse(threadId: string, text: string, file1?: File, file2?: File, file3?: File) {
    return this.postFile<BBSResponse>("bbs/response/add", {
      threadId,
      text,
      file1,
      file2,
      file3,
    });
  }

  async addThread(
    kind: string,
    title: string,
    text: string,
    file1?: File,
    file2?: File,
    file3?: File
  ) {
    return this.postFile("bbs/add", {
      kind,
      title,
      text,
      file1,
      file2,
      file3,
    });
  }
}
