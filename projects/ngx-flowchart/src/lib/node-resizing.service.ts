import { FcModelService } from './model.service';
import { FcNode, FlowchartConstants } from './ngx-flowchart.models';

const nodeResizeScope: NodeResizeScope = {
    resizeElement: null
};

export class FcNodeResizingService {

    nodeResizingScope: NodeResizingScope = {
        resizeStarted: false,
        resizeElement: null,
        resizedNode: null,
        resizeHandle: null,
        originalWidth: 0,
        originalHeight: 0,
        originalX: 0,
        originalY: 0,
        startX: 0,
        startY: 0
    };

    private readonly modelService: FcModelService;
    private readonly automaticResize: boolean;
    private readonly applyFunction: <T>(fn: (...args: any[]) => T) => T;
    private readonly minNodeWidth: number = 150;
    private readonly minNodeHeight: number = 30;

    // private resizingNode: FcNode | null = null;
    // private resizingElement: HTMLElement | null = null;
    // private initialMouseX = 0;
    // private initialMouseY = 0;
    // private initialWidth: () => 0;
    // private initialHeight: number = 0;

    // // nodeResizingScope: NodeResizingScope = {
    // //     resizingNode: null,
    // //     initialWidth: 0,
    // //     initialHeight: 0
    // // };

    constructor(
        modelService: FcModelService,
        applyFunction: <T>(fn: (...args: any[]) => T) => T,
        automaticResize: boolean,
        minNodeWidth: number = 50,
        minNodeHeight: number = 30
    ) {
        this.modelService = modelService;
        this.applyFunction = applyFunction;
        this.automaticResize = automaticResize;
        this.minNodeWidth = minNodeWidth;
        this.minNodeHeight = minNodeHeight;
    }

    private getBoundedWidth(width: number): number {
        return Math.max(width, this.minNodeWidth);
    }

    private getBoundedHeight(height: number): number {
        return Math.max(height, this.minNodeHeight);
    }

    private getBoundedX(x: number, width: number): number {
        const maxX = this.modelService.canvasHtmlElement.offsetWidth - width;
        return Math.max(0, Math.min(x, maxX));
    }

    private getBoundedY(y: number, height: number): number {
        const maxY = this.modelService.canvasHtmlElement.offsetHeight - height;
        return Math.max(0, Math.min(y, maxY));
    }

    public isResizingNode(node: FcNode): boolean {
        return this.nodeResizingScope.resizedNode === node;
    }

    public resizestart(event: MouseEvent, node: FcNode, handleType: ResizeHandleType) {
        console.log('🔧 RESIZE START - Node:', node.id, 'Resizable:', node.resizable);

        if (node.readonly || !node.resizable) {
            return;
        }

        // Clear previous resize state
        this.nodeResizingScope.resizeStarted = false;
        this.nodeResizingScope.resizedNode = null;
        this.nodeResizingScope.resizeHandle = null;

        const nodeElement = this.modelService.nodes.getHtmlElement(node.id);
        if (!nodeElement) {
            return;
        }

        // Initialize resize scope
        this.nodeResizingScope.resizedNode = node;
        this.nodeResizingScope.resizeHandle = handleType;
        this.nodeResizingScope.originalWidth = node.width ? node.width() : nodeElement.offsetWidth;
        this.nodeResizingScope.originalHeight = node.height ? node.height() : nodeElement.offsetHeight;
        this.nodeResizingScope.originalX = node.x || 0;
        this.nodeResizingScope.originalY = node.y || 0;
        this.nodeResizingScope.startX = event.clientX;
        this.nodeResizingScope.startY = event.clientY;
        this.nodeResizingScope.resizeStarted = true;

        console.log('📏 Initial dimensions - Width:', this.nodeResizingScope.originalWidth,
            'Height:', this.nodeResizingScope.originalHeight);

        // Prevent text selection during resize
        event.preventDefault();
        event.stopPropagation();

        // Add global event listeners
        document.addEventListener('mousemove', this.handleMousemove.bind(this));
        document.addEventListener('mouseup', this.handleMouseup.bind(this));

        // Add styles to indicate resizing
        document.body.style.userSelect = 'none';
        // document.body.style.cursor = this.getResizeCursor(handleType);
        document.body.style.cursor = 'nwse-resize';
    }

    private handleMousemove(event: MouseEvent) {
        if (!this.nodeResizingScope.resizeStarted || !this.nodeResizingScope.resizedNode) {
            return;
        }

        this.applyFunction(() => {
            const node = this.nodeResizingScope.resizedNode;
            // const handleType = this.nodeResizingScope.resizeHandle;
            const deltaX = event.clientX - this.nodeResizingScope.startX;
            const deltaY = event.clientY - this.nodeResizingScope.startY;

            console.log('🖱️  Mouse move - DeltaX:', deltaX, 'DeltaY:', deltaY);

            // let newWidth = this.nodeResizingScope.originalWidth;
            // let newHeight = this.nodeResizingScope.originalHeight;
            // SE resize: only change width and height, keep position the same
            const newWidth = Math.max(this.minNodeWidth, this.nodeResizingScope.originalWidth + deltaX);
            const newHeight = Math.max(this.minNodeHeight, this.nodeResizingScope.originalHeight + deltaY);
            let newX = this.nodeResizingScope.originalX;
            let newY = this.nodeResizingScope.originalY;

            console.log('📐 New dimensions - Width:', newWidth, 'Height:', newHeight);

            // switch (handleType) {
            //     case 'east':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth + deltaX);
            //         break;
            //     case 'west':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth - deltaX);
            //         newX = this.getBoundedX(this.nodeResizingScope.originalX + deltaX, newWidth);
            //         break;
            //     case 'south':
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight + deltaY);
            //         break;
            //     case 'north':
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight - deltaY);
            //         newY = this.getBoundedY(this.nodeResizingScope.originalY + deltaY, newHeight);
            //         break;
            //     case 'southeast':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth + deltaX);
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight + deltaY);
            //         break;
            //     case 'southwest':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth - deltaX);
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight + deltaY);
            //         newX = this.getBoundedX(this.nodeResizingScope.originalX + deltaX, newWidth);
            //         break;
            //     case 'northeast':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth + deltaX);
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight - deltaY);
            //         newY = this.getBoundedY(this.nodeResizingScope.originalY + deltaY, newHeight);
            //         break;
            //     case 'northwest':
            //         newWidth = this.getBoundedWidth(this.nodeResizingScope.originalWidth - deltaX);
            //         newHeight = this.getBoundedHeight(this.nodeResizingScope.originalHeight - deltaY);
            //         newX = this.getBoundedX(this.nodeResizingScope.originalX + deltaX, newWidth);
            //         newY = this.getBoundedY(this.nodeResizingScope.originalY + deltaY, newHeight);
            //         break;
            // }

            // Update node properties
            if (node.width) {
                node.width = () => newWidth;
            } else {
                (node as any).width = () => newWidth;
            }

            if (node.height) {
                node.height = () => newHeight;
            } else {
                (node as any).height = () => newHeight;
            }

            node.x = newX;
            node.y = newY;

            // Update position functions if they exist
            if (node.left) node.left = () => newX;
            if (node.top) node.top = () => newY;
            if (node.right) node.right = () => newX + newWidth;
            if (node.bottom) node.bottom = () => newY + newHeight;

            console.log('✅ Node updated - Current width():', node.width(), 'Current height():', node.height());

            const nodeElement = this.modelService.nodes.getHtmlElement(node.id);
            if (nodeElement) {
                nodeElement.style.width = newWidth + 'px';
                nodeElement.style.height = newHeight + 'px';
                console.log('🎨 DOM element updated with new dimensions');
            } else {
                console.log('❌ Node element not found for ID:', node.id);
            }

            this.modelService.notifyModelChanged();
            console.log('📢 Model change notified');
        });

        event.preventDefault();
        event.stopPropagation();
    }

    private handleMouseup(event: MouseEvent) {
        if (this.nodeResizingScope.resizeStarted) {
            this.resizeend(event);
        }
    }

    public resizeend(event: MouseEvent) {
        console.log('🔚 RESIZE END');
        this.applyFunction(() => {
            // Clean up event listeners
            document.removeEventListener('mousemove', this.handleMousemove.bind(this));
            document.removeEventListener('mouseup', this.handleMouseup.bind(this));

            // Restore styles
            document.body.style.userSelect = '';
            document.body.style.cursor = '';

            if (this.nodeResizingScope.resizeStarted && this.nodeResizingScope.resizedNode) {
                // Final update to ensure bounds are respected
                const node = this.nodeResizingScope.resizedNode;
                const currentWidth = node.width ? node.width() : 0;
                const currentHeight = node.height ? node.height() : 0;

                if (node.width) {
                    node.width = () => this.getBoundedWidth(currentWidth);
                }
                if (node.height) {
                    node.height = () => this.getBoundedHeight(currentHeight);
                }
                const finalWidth = Math.max(this.minNodeWidth, currentWidth);
                const finalHeight = Math.max(this.minNodeHeight, currentHeight);
                console.log('🎯 Final dimensions - Width:', node.width(), 'Height:', node.height());

                const nodeElement = this.modelService.nodes.getHtmlElement(node.id);
                if (nodeElement) {
                    nodeElement.style.width = finalWidth + 'px';
                    nodeElement.style.height = finalHeight + 'px';
                    console.log('🎯 Final dimensions applied to DOM');
                }

                this.modelService.notifyModelChanged();
            }

            // Reset resize scope
            this.nodeResizingScope.resizeStarted = false;
            this.nodeResizingScope.resizedNode = null;
            this.nodeResizingScope.resizeHandle = null;
        });

        event.preventDefault();
        event.stopPropagation();
    }

    private getResizeCursor(handleType: ResizeHandleType): string {
        switch (handleType) {
            case 'east':
            case 'west':
                return 'ew-resize';
            case 'north':
            case 'south':
                return 'ns-resize';
            case 'northeast':
            case 'southwest':
                return 'nesw-resize';
            case 'northwest':
            case 'southeast':
                return 'nwse-resize';
            default:
                return 'default';
        }
    }

    public createResizeHandles(nodeElement: HTMLElement, node: FcNode): void {
        if (!node.resizable) {
            return;
        }

        const handles: ResizeHandleType[] = [
            'north', 'south', 'east', 'west',
            'northeast', 'northwest', 'southeast', 'southwest'
        ];

        handles.forEach(handle => {
            const handleElement = document.createElement('div');
            handleElement.className = `fc-resize-handle fc-resize-${handle}`;
            handleElement.style.position = 'absolute';
            handleElement.style.background = 'transparent';
            handleElement.style.zIndex = '10';

            // Position the handle
            this.positionResizeHandle(handleElement, handle);

            // Add event listener
            handleElement.addEventListener('mousedown', (event) => {
                this.resizestart(event, node, handle);
            });

            nodeElement.appendChild(handleElement);
        });
    }

    private positionResizeHandle(handleElement: HTMLElement, handleType: ResizeHandleType): void {
        const size = 8;
        const offset = -size / 2;

        switch (handleType) {
            case 'north':
                handleElement.style.top = '0';
                handleElement.style.left = '50%';
                handleElement.style.transform = 'translateX(-50%)';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'ns-resize';
                break;
            case 'south':
                handleElement.style.bottom = '0';
                handleElement.style.left = '50%';
                handleElement.style.transform = 'translateX(-50%)';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'ns-resize';
                break;
            case 'east':
                handleElement.style.right = '0';
                handleElement.style.top = '50%';
                handleElement.style.transform = 'translateY(-50%)';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'ew-resize';
                break;
            case 'west':
                handleElement.style.left = '0';
                handleElement.style.top = '50%';
                handleElement.style.transform = 'translateY(-50%)';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'ew-resize';
                break;
            case 'northeast':
                handleElement.style.top = offset + 'px';
                handleElement.style.right = offset + 'px';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'nesw-resize';
                break;
            case 'northwest':
                handleElement.style.top = offset + 'px';
                handleElement.style.left = offset + 'px';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'nwse-resize';
                break;
            case 'southeast':
                handleElement.style.bottom = offset + 'px';
                handleElement.style.right = offset + 'px';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'nwse-resize';
                break;
            case 'southwest':
                handleElement.style.bottom = offset + 'px';
                handleElement.style.left = offset + 'px';
                handleElement.style.width = size + 'px';
                handleElement.style.height = size + 'px';
                handleElement.style.cursor = 'nesw-resize';
                break;
        }
    }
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

export type ResizeHandleType =
    | 'north' | 'south' | 'east' | 'west'
    | 'northeast' | 'northwest' | 'southeast' | 'southwest';