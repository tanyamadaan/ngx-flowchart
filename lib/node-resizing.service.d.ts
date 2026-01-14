import { FcModelService } from './model.service';
import { FcNode } from './ngx-flowchart.models';
export declare class FcNodeResizingService {
    nodeResizingScope: NodeResizingScope;
    private readonly modelService;
    private readonly automaticResize;
    private readonly applyFunction;
    private readonly minNodeWidth;
    private readonly minNodeHeight;
    constructor(modelService: FcModelService, applyFunction: <T>(fn: (...args: any[]) => T) => T, automaticResize: boolean, minNodeWidth?: number, minNodeHeight?: number);
    private getBoundedWidth;
    private getBoundedHeight;
    private getBoundedX;
    private getBoundedY;
    isResizingNode(node: FcNode): boolean;
    resizestart(event: MouseEvent, node: FcNode, handleType: ResizeHandleType): void;
    private handleMousemove;
    private handleMouseup;
    resizeend(event: MouseEvent): void;
    private getResizeCursor;
    createResizeHandles(nodeElement: HTMLElement, node: FcNode): void;
    private positionResizeHandle;
}
export interface NodeResizingScope {
    resizeStarted: boolean;
    resizeElement: HTMLElement | null;
    resizedNode: FcNode | null;
    resizeHandle: ResizeHandleType | null;
    originalWidth: number;
    originalHeight: number;
    originalX: number;
    originalY: number;
    startX: number;
    startY: number;
}
export interface NodeResizeScope {
    resizeElement: HTMLElement | null;
}
export type ResizeHandleType = 'north' | 'south' | 'east' | 'west' | 'northeast' | 'northwest' | 'southeast' | 'southwest';
