const nodeResizeScope = {
    resizeElement: null
};
export class FcNodeResizingService {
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
    constructor(modelService, applyFunction, automaticResize, minNodeWidth = 50, minNodeHeight = 30) {
        this.nodeResizingScope = {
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
        this.minNodeWidth = 150;
        this.minNodeHeight = 30;
        this.modelService = modelService;
        this.applyFunction = applyFunction;
        this.automaticResize = automaticResize;
        this.minNodeWidth = minNodeWidth;
        this.minNodeHeight = minNodeHeight;
    }
    getBoundedWidth(width) {
        return Math.max(width, this.minNodeWidth);
    }
    getBoundedHeight(height) {
        return Math.max(height, this.minNodeHeight);
    }
    getBoundedX(x, width) {
        const maxX = this.modelService.canvasHtmlElement.offsetWidth - width;
        return Math.max(0, Math.min(x, maxX));
    }
    getBoundedY(y, height) {
        const maxY = this.modelService.canvasHtmlElement.offsetHeight - height;
        return Math.max(0, Math.min(y, maxY));
    }
    isResizingNode(node) {
        return this.nodeResizingScope.resizedNode === node;
    }
    resizestart(event, node, handleType) {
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
        console.log('📏 Initial dimensions - Width:', this.nodeResizingScope.originalWidth, 'Height:', this.nodeResizingScope.originalHeight);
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
    handleMousemove(event) {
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
            }
            else {
                node.width = () => newWidth;
            }
            if (node.height) {
                node.height = () => newHeight;
            }
            else {
                node.height = () => newHeight;
            }
            node.x = newX;
            node.y = newY;
            // Update position functions if they exist
            if (node.left)
                node.left = () => newX;
            if (node.top)
                node.top = () => newY;
            if (node.right)
                node.right = () => newX + newWidth;
            if (node.bottom)
                node.bottom = () => newY + newHeight;
            console.log('✅ Node updated - Current width():', node.width(), 'Current height():', node.height());
            const nodeElement = this.modelService.nodes.getHtmlElement(node.id);
            if (nodeElement) {
                nodeElement.style.width = newWidth + 'px';
                nodeElement.style.height = newHeight + 'px';
                console.log('🎨 DOM element updated with new dimensions');
            }
            else {
                console.log('❌ Node element not found for ID:', node.id);
            }
            this.modelService.notifyModelChanged();
            console.log('📢 Model change notified');
        });
        event.preventDefault();
        event.stopPropagation();
    }
    handleMouseup(event) {
        if (this.nodeResizingScope.resizeStarted) {
            this.resizeend(event);
        }
    }
    resizeend(event) {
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
    getResizeCursor(handleType) {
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
    createResizeHandles(nodeElement, node) {
        if (!node.resizable) {
            return;
        }
        const handles = [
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
    positionResizeHandle(handleElement, handleType) {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibm9kZS1yZXNpemluZy5zZXJ2aWNlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vcHJvamVjdHMvbmd4LWZsb3djaGFydC9zcmMvbGliL25vZGUtcmVzaXppbmcuc2VydmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFHQSxNQUFNLGVBQWUsR0FBb0I7SUFDckMsYUFBYSxFQUFFLElBQUk7Q0FDdEIsQ0FBQztBQUVGLE1BQU0sT0FBTyxxQkFBcUI7SUFxQjlCLDhDQUE4QztJQUM5QyxzREFBc0Q7SUFDdEQsNkJBQTZCO0lBQzdCLDZCQUE2QjtJQUM3QixpQ0FBaUM7SUFDakMscUNBQXFDO0lBRXJDLDhDQUE4QztJQUM5Qyw2QkFBNkI7SUFDN0IsMEJBQTBCO0lBQzFCLDBCQUEwQjtJQUMxQixRQUFRO0lBRVIsWUFDSSxZQUE0QixFQUM1QixhQUFrRCxFQUNsRCxlQUF3QixFQUN4QixlQUF1QixFQUFFLEVBQ3pCLGdCQUF3QixFQUFFO1FBckM5QixzQkFBaUIsR0FBc0I7WUFDbkMsYUFBYSxFQUFFLEtBQUs7WUFDcEIsYUFBYSxFQUFFLElBQUk7WUFDbkIsV0FBVyxFQUFFLElBQUk7WUFDakIsWUFBWSxFQUFFLElBQUk7WUFDbEIsYUFBYSxFQUFFLENBQUM7WUFDaEIsY0FBYyxFQUFFLENBQUM7WUFDakIsU0FBUyxFQUFFLENBQUM7WUFDWixTQUFTLEVBQUUsQ0FBQztZQUNaLE1BQU0sRUFBRSxDQUFDO1lBQ1QsTUFBTSxFQUFFLENBQUM7U0FDWixDQUFDO1FBS2UsaUJBQVksR0FBVyxHQUFHLENBQUM7UUFDM0Isa0JBQWEsR0FBVyxFQUFFLENBQUM7UUFzQnhDLElBQUksQ0FBQyxZQUFZLEdBQUcsWUFBWSxDQUFDO1FBQ2pDLElBQUksQ0FBQyxhQUFhLEdBQUcsYUFBYSxDQUFDO1FBQ25DLElBQUksQ0FBQyxlQUFlLEdBQUcsZUFBZSxDQUFDO1FBQ3ZDLElBQUksQ0FBQyxZQUFZLEdBQUcsWUFBWSxDQUFDO1FBQ2pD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LElBQUksR0FBRyxJQUFJLENBQUM7Z0JBQ3hDLGFBQWEsQ0FBQyxLQUFLLENBQUMsTUFBTSxHQUFHLElBQUksR0FBRyxJQUFJLENBQUM7Z0JBQ3pDLGFBQWEsQ0FBQyxLQUFLLENBQUMsTUFBTSxHQUFHLGFBQWEsQ0FBQztnQkFDM0MsTUFBTTtRQUNkLENBQUM7SUFDTCxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBGY01vZGVsU2VydmljZSB9IGZyb20gJy4vbW9kZWwuc2VydmljZSc7XG5pbXBvcnQgeyBGY05vZGUsIEZsb3djaGFydENvbnN0YW50cyB9IGZyb20gJy4vbmd4LWZsb3djaGFydC5tb2RlbHMnO1xuXG5jb25zdCBub2RlUmVzaXplU2NvcGU6IE5vZGVSZXNpemVTY29wZSA9IHtcbiAgICByZXNpemVFbGVtZW50OiBudWxsXG59O1xuXG5leHBvcnQgY2xhc3MgRmNOb2RlUmVzaXppbmdTZXJ2aWNlIHtcblxuICAgIG5vZGVSZXNpemluZ1Njb3BlOiBOb2RlUmVzaXppbmdTY29wZSA9IHtcbiAgICAgICAgcmVzaXplU3RhcnRlZDogZmFsc2UsXG4gICAgICAgIHJlc2l6ZUVsZW1lbnQ6IG51bGwsXG4gICAgICAgIHJlc2l6ZWROb2RlOiBudWxsLFxuICAgICAgICByZXNpemVIYW5kbGU6IG51bGwsXG4gICAgICAgIG9yaWdpbmFsV2lkdGg6IDAsXG4gICAgICAgIG9yaWdpbmFsSGVpZ2h0OiAwLFxuICAgICAgICBvcmlnaW5hbFg6IDAsXG4gICAgICAgIG9yaWdpbmFsWTogMCxcbiAgICAgICAgc3RhcnRYOiAwLFxuICAgICAgICBzdGFydFk6IDBcbiAgICB9O1xuXG4gICAgcHJpdmF0ZSByZWFkb25seSBtb2RlbFNlcnZpY2U6IEZjTW9kZWxTZXJ2aWNlO1xuICAgIHByaXZhdGUgcmVhZG9ubHkgYXV0b21hdGljUmVzaXplOiBib29sZWFuO1xuICAgIHByaXZhdGUgcmVhZG9ubHkgYXBwbHlGdW5jdGlvbjogPFQ+KGZuOiAoLi4uYXJnczogYW55W10pID0+IFQpID0+IFQ7XG4gICAgcHJpdmF0ZSByZWFkb25seSBtaW5Ob2RlV2lkdGg6IG51bWJlciA9IDE1MDtcbiAgICBwcml2YXRlIHJlYWRvbmx5IG1pbk5vZGVIZWlnaHQ6IG51bWJlciA9IDMwO1xuXG4gICAgLy8gcHJpdmF0ZSByZXNpemluZ05vZGU6IEZjTm9kZSB8IG51bGwgPSBudWxsO1xuICAgIC8vIHByaXZhdGUgcmVzaXppbmdFbGVtZW50OiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICAgIC8vIHByaXZhdGUgaW5pdGlhbE1vdXNlWCA9IDA7XG4gICAgLy8gcHJpdmF0ZSBpbml0aWFsTW91c2VZID0gMDtcbiAgICAvLyBwcml2YXRlIGluaXRpYWxXaWR0aDogKCkgPT4gMDtcbiAgICAvLyBwcml2YXRlIGluaXRpYWxIZWlnaHQ6IG51bWJlciA9IDA7XG5cbiAgICAvLyAvLyBub2RlUmVzaXppbmdTY29wZTogTm9kZVJlc2l6aW5nU2NvcGUgPSB7XG4gICAgLy8gLy8gICAgIHJlc2l6aW5nTm9kZTogbnVsbCxcbiAgICAvLyAvLyAgICAgaW5pdGlhbFdpZHRoOiAwLFxuICAgIC8vIC8vICAgICBpbml0aWFsSGVpZ2h0OiAwXG4gICAgLy8gLy8gfTtcblxuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBtb2RlbFNlcnZpY2U6IEZjTW9kZWxTZXJ2aWNlLFxuICAgICAgICBhcHBseUZ1bmN0aW9uOiA8VD4oZm46ICguLi5hcmdzOiBhbnlbXSkgPT4gVCkgPT4gVCxcbiAgICAgICAgYXV0b21hdGljUmVzaXplOiBib29sZWFuLFxuICAgICAgICBtaW5Ob2RlV2lkdGg6IG51bWJlciA9IDUwLFxuICAgICAgICBtaW5Ob2RlSGVpZ2h0OiBudW1iZXIgPSAzMFxuICAgICkge1xuICAgICAgICB0aGlzLm1vZGVsU2VydmljZSA9IG1vZGVsU2VydmljZTtcbiAgICAgICAgdGhpcy5hcHBseUZ1bmN0aW9uID0gYXBwbHlGdW5jdGlvbjtcbiAgICAgICAgdGhpcy5hdXRvbWF0aWNSZXNpemUgPSBhdXRvbWF0aWNSZXNpemU7XG4gICAgICAgIHRoaXMubWluTm9kZVdpZHRoID0gbWluTm9kZVdpZHRoO1xuICAgICAgICB0aGlzLm1pbk5vZGVIZWlnaHQgPSBtaW5Ob2RlSGVpZ2h0O1xuICAgIH1cblxuICAgIHByaXZhdGUgZ2V0Qm91bmRlZFdpZHRoKHdpZHRoOiBudW1iZXIpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgod2lkdGgsIHRoaXMubWluTm9kZVdpZHRoKTtcbiAgICB9XG5cbiAgICBwcml2YXRlIGdldEJvdW5kZWRIZWlnaHQoaGVpZ2h0OiBudW1iZXIpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoaGVpZ2h0LCB0aGlzLm1pbk5vZGVIZWlnaHQpO1xuICAgIH1cblxuICAgIHByaXZhdGUgZ2V0Qm91bmRlZFgoeDogbnVtYmVyLCB3aWR0aDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAgICAgY29uc3QgbWF4WCA9IHRoaXMubW9kZWxTZXJ2aWNlLmNhbnZhc0h0bWxFbGVtZW50Lm9mZnNldFdpZHRoIC0gd2lkdGg7XG4gICAgICAgIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbih4LCBtYXhYKSk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBnZXRCb3VuZGVkWSh5OiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAgICAgY29uc3QgbWF4WSA9IHRoaXMubW9kZWxTZXJ2aWNlLmNhbnZhc0h0bWxFbGVtZW50Lm9mZnNldEhlaWdodCAtIGhlaWdodDtcbiAgICAgICAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKHksIG1heFkpKTtcbiAgICB9XG5cbiAgICBwdWJsaWMgaXNSZXNpemluZ05vZGUobm9kZTogRmNOb2RlKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZWROb2RlID09PSBub2RlO1xuICAgIH1cblxuICAgIHB1YmxpYyByZXNpemVzdGFydChldmVudDogTW91c2VFdmVudCwgbm9kZTogRmNOb2RlLCBoYW5kbGVUeXBlOiBSZXNpemVIYW5kbGVUeXBlKSB7XG4gICAgICAgIGNvbnNvbGUubG9nKCfwn5SnIFJFU0laRSBTVEFSVCAtIE5vZGU6Jywgbm9kZS5pZCwgJ1Jlc2l6YWJsZTonLCBub2RlLnJlc2l6YWJsZSk7XG5cbiAgICAgICAgaWYgKG5vZGUucmVhZG9ubHkgfHwgIW5vZGUucmVzaXphYmxlKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDbGVhciBwcmV2aW91cyByZXNpemUgc3RhdGVcbiAgICAgICAgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVTdGFydGVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMubm9kZVJlc2l6aW5nU2NvcGUucmVzaXplZE5vZGUgPSBudWxsO1xuICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZUhhbmRsZSA9IG51bGw7XG5cbiAgICAgICAgY29uc3Qgbm9kZUVsZW1lbnQgPSB0aGlzLm1vZGVsU2VydmljZS5ub2Rlcy5nZXRIdG1sRWxlbWVudChub2RlLmlkKTtcbiAgICAgICAgaWYgKCFub2RlRWxlbWVudCkge1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gSW5pdGlhbGl6ZSByZXNpemUgc2NvcGVcbiAgICAgICAgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVkTm9kZSA9IG5vZGU7XG4gICAgICAgIHRoaXMubm9kZVJlc2l6aW5nU2NvcGUucmVzaXplSGFuZGxlID0gaGFuZGxlVHlwZTtcbiAgICAgICAgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbFdpZHRoID0gbm9kZS53aWR0aCA/IG5vZGUud2lkdGgoKSA6IG5vZGVFbGVtZW50Lm9mZnNldFdpZHRoO1xuICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsSGVpZ2h0ID0gbm9kZS5oZWlnaHQgPyBub2RlLmhlaWdodCgpIDogbm9kZUVsZW1lbnQub2Zmc2V0SGVpZ2h0O1xuICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsWCA9IG5vZGUueCB8fCAwO1xuICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsWSA9IG5vZGUueSB8fCAwO1xuICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnN0YXJ0WCA9IGV2ZW50LmNsaWVudFg7XG4gICAgICAgIHRoaXMubm9kZVJlc2l6aW5nU2NvcGUuc3RhcnRZID0gZXZlbnQuY2xpZW50WTtcbiAgICAgICAgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVTdGFydGVkID0gdHJ1ZTtcblxuICAgICAgICBjb25zb2xlLmxvZygn8J+TjyBJbml0aWFsIGRpbWVuc2lvbnMgLSBXaWR0aDonLCB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGgsXG4gICAgICAgICAgICAnSGVpZ2h0OicsIHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxIZWlnaHQpO1xuXG4gICAgICAgIC8vIFByZXZlbnQgdGV4dCBzZWxlY3Rpb24gZHVyaW5nIHJlc2l6ZVxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcblxuICAgICAgICAvLyBBZGQgZ2xvYmFsIGV2ZW50IGxpc3RlbmVyc1xuICAgICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZW1vdmUnLCB0aGlzLmhhbmRsZU1vdXNlbW92ZS5iaW5kKHRoaXMpKTtcbiAgICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignbW91c2V1cCcsIHRoaXMuaGFuZGxlTW91c2V1cC5iaW5kKHRoaXMpKTtcblxuICAgICAgICAvLyBBZGQgc3R5bGVzIHRvIGluZGljYXRlIHJlc2l6aW5nXG4gICAgICAgIGRvY3VtZW50LmJvZHkuc3R5bGUudXNlclNlbGVjdCA9ICdub25lJztcbiAgICAgICAgLy8gZG9jdW1lbnQuYm9keS5zdHlsZS5jdXJzb3IgPSB0aGlzLmdldFJlc2l6ZUN1cnNvcihoYW5kbGVUeXBlKTtcbiAgICAgICAgZG9jdW1lbnQuYm9keS5zdHlsZS5jdXJzb3IgPSAnbndzZS1yZXNpemUnO1xuICAgIH1cblxuICAgIHByaXZhdGUgaGFuZGxlTW91c2Vtb3ZlKGV2ZW50OiBNb3VzZUV2ZW50KSB7XG4gICAgICAgIGlmICghdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVTdGFydGVkIHx8ICF0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZWROb2RlKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmFwcGx5RnVuY3Rpb24oKCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZVJlc2l6aW5nU2NvcGUucmVzaXplZE5vZGU7XG4gICAgICAgICAgICAvLyBjb25zdCBoYW5kbGVUeXBlID0gdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVIYW5kbGU7XG4gICAgICAgICAgICBjb25zdCBkZWx0YVggPSBldmVudC5jbGllbnRYIC0gdGhpcy5ub2RlUmVzaXppbmdTY29wZS5zdGFydFg7XG4gICAgICAgICAgICBjb25zdCBkZWx0YVkgPSBldmVudC5jbGllbnRZIC0gdGhpcy5ub2RlUmVzaXppbmdTY29wZS5zdGFydFk7XG5cbiAgICAgICAgICAgIGNvbnNvbGUubG9nKCfwn5ax77iPICBNb3VzZSBtb3ZlIC0gRGVsdGFYOicsIGRlbHRhWCwgJ0RlbHRhWTonLCBkZWx0YVkpO1xuXG4gICAgICAgICAgICAvLyBsZXQgbmV3V2lkdGggPSB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGg7XG4gICAgICAgICAgICAvLyBsZXQgbmV3SGVpZ2h0ID0gdGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbEhlaWdodDtcbiAgICAgICAgICAgIC8vIFNFIHJlc2l6ZTogb25seSBjaGFuZ2Ugd2lkdGggYW5kIGhlaWdodCwga2VlcCBwb3NpdGlvbiB0aGUgc2FtZVxuICAgICAgICAgICAgY29uc3QgbmV3V2lkdGggPSBNYXRoLm1heCh0aGlzLm1pbk5vZGVXaWR0aCwgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbFdpZHRoICsgZGVsdGFYKTtcbiAgICAgICAgICAgIGNvbnN0IG5ld0hlaWdodCA9IE1hdGgubWF4KHRoaXMubWluTm9kZUhlaWdodCwgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbEhlaWdodCArIGRlbHRhWSk7XG4gICAgICAgICAgICBsZXQgbmV3WCA9IHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxYO1xuICAgICAgICAgICAgbGV0IG5ld1kgPSB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsWTtcblxuICAgICAgICAgICAgY29uc29sZS5sb2coJ/Cfk5AgTmV3IGRpbWVuc2lvbnMgLSBXaWR0aDonLCBuZXdXaWR0aCwgJ0hlaWdodDonLCBuZXdIZWlnaHQpO1xuXG4gICAgICAgICAgICAvLyBzd2l0Y2ggKGhhbmRsZVR5cGUpIHtcbiAgICAgICAgICAgIC8vICAgICBjYXNlICdlYXN0JzpcbiAgICAgICAgICAgIC8vICAgICAgICAgbmV3V2lkdGggPSB0aGlzLmdldEJvdW5kZWRXaWR0aCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGggKyBkZWx0YVgpO1xuICAgICAgICAgICAgLy8gICAgICAgICBicmVhaztcbiAgICAgICAgICAgIC8vICAgICBjYXNlICd3ZXN0JzpcbiAgICAgICAgICAgIC8vICAgICAgICAgbmV3V2lkdGggPSB0aGlzLmdldEJvdW5kZWRXaWR0aCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGggLSBkZWx0YVgpO1xuICAgICAgICAgICAgLy8gICAgICAgICBuZXdYID0gdGhpcy5nZXRCb3VuZGVkWCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsWCArIGRlbHRhWCwgbmV3V2lkdGgpO1xuICAgICAgICAgICAgLy8gICAgICAgICBicmVhaztcbiAgICAgICAgICAgIC8vICAgICBjYXNlICdzb3V0aCc6XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld0hlaWdodCA9IHRoaXMuZ2V0Qm91bmRlZEhlaWdodCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsSGVpZ2h0ICsgZGVsdGFZKTtcbiAgICAgICAgICAgIC8vICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICAvLyAgICAgY2FzZSAnbm9ydGgnOlxuICAgICAgICAgICAgLy8gICAgICAgICBuZXdIZWlnaHQgPSB0aGlzLmdldEJvdW5kZWRIZWlnaHQodGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbEhlaWdodCAtIGRlbHRhWSk7XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld1kgPSB0aGlzLmdldEJvdW5kZWRZKHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxZICsgZGVsdGFZLCBuZXdIZWlnaHQpO1xuICAgICAgICAgICAgLy8gICAgICAgICBicmVhaztcbiAgICAgICAgICAgIC8vICAgICBjYXNlICdzb3V0aGVhc3QnOlxuICAgICAgICAgICAgLy8gICAgICAgICBuZXdXaWR0aCA9IHRoaXMuZ2V0Qm91bmRlZFdpZHRoKHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxXaWR0aCArIGRlbHRhWCk7XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld0hlaWdodCA9IHRoaXMuZ2V0Qm91bmRlZEhlaWdodCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsSGVpZ2h0ICsgZGVsdGFZKTtcbiAgICAgICAgICAgIC8vICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICAvLyAgICAgY2FzZSAnc291dGh3ZXN0JzpcbiAgICAgICAgICAgIC8vICAgICAgICAgbmV3V2lkdGggPSB0aGlzLmdldEJvdW5kZWRXaWR0aCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGggLSBkZWx0YVgpO1xuICAgICAgICAgICAgLy8gICAgICAgICBuZXdIZWlnaHQgPSB0aGlzLmdldEJvdW5kZWRIZWlnaHQodGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbEhlaWdodCArIGRlbHRhWSk7XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld1ggPSB0aGlzLmdldEJvdW5kZWRYKHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxYICsgZGVsdGFYLCBuZXdXaWR0aCk7XG4gICAgICAgICAgICAvLyAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgLy8gICAgIGNhc2UgJ25vcnRoZWFzdCc6XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld1dpZHRoID0gdGhpcy5nZXRCb3VuZGVkV2lkdGgodGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbFdpZHRoICsgZGVsdGFYKTtcbiAgICAgICAgICAgIC8vICAgICAgICAgbmV3SGVpZ2h0ID0gdGhpcy5nZXRCb3VuZGVkSGVpZ2h0KHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxIZWlnaHQgLSBkZWx0YVkpO1xuICAgICAgICAgICAgLy8gICAgICAgICBuZXdZID0gdGhpcy5nZXRCb3VuZGVkWSh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsWSArIGRlbHRhWSwgbmV3SGVpZ2h0KTtcbiAgICAgICAgICAgIC8vICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICAvLyAgICAgY2FzZSAnbm9ydGh3ZXN0JzpcbiAgICAgICAgICAgIC8vICAgICAgICAgbmV3V2lkdGggPSB0aGlzLmdldEJvdW5kZWRXaWR0aCh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLm9yaWdpbmFsV2lkdGggLSBkZWx0YVgpO1xuICAgICAgICAgICAgLy8gICAgICAgICBuZXdIZWlnaHQgPSB0aGlzLmdldEJvdW5kZWRIZWlnaHQodGhpcy5ub2RlUmVzaXppbmdTY29wZS5vcmlnaW5hbEhlaWdodCAtIGRlbHRhWSk7XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld1ggPSB0aGlzLmdldEJvdW5kZWRYKHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxYICsgZGVsdGFYLCBuZXdXaWR0aCk7XG4gICAgICAgICAgICAvLyAgICAgICAgIG5ld1kgPSB0aGlzLmdldEJvdW5kZWRZKHRoaXMubm9kZVJlc2l6aW5nU2NvcGUub3JpZ2luYWxZICsgZGVsdGFZLCBuZXdIZWlnaHQpO1xuICAgICAgICAgICAgLy8gICAgICAgICBicmVhaztcbiAgICAgICAgICAgIC8vIH1cblxuICAgICAgICAgICAgLy8gVXBkYXRlIG5vZGUgcHJvcGVydGllc1xuICAgICAgICAgICAgaWYgKG5vZGUud2lkdGgpIHtcbiAgICAgICAgICAgICAgICBub2RlLndpZHRoID0gKCkgPT4gbmV3V2lkdGg7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIChub2RlIGFzIGFueSkud2lkdGggPSAoKSA9PiBuZXdXaWR0aDtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKG5vZGUuaGVpZ2h0KSB7XG4gICAgICAgICAgICAgICAgbm9kZS5oZWlnaHQgPSAoKSA9PiBuZXdIZWlnaHQ7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIChub2RlIGFzIGFueSkuaGVpZ2h0ID0gKCkgPT4gbmV3SGVpZ2h0O1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBub2RlLnggPSBuZXdYO1xuICAgICAgICAgICAgbm9kZS55ID0gbmV3WTtcblxuICAgICAgICAgICAgLy8gVXBkYXRlIHBvc2l0aW9uIGZ1bmN0aW9ucyBpZiB0aGV5IGV4aXN0XG4gICAgICAgICAgICBpZiAobm9kZS5sZWZ0KSBub2RlLmxlZnQgPSAoKSA9PiBuZXdYO1xuICAgICAgICAgICAgaWYgKG5vZGUudG9wKSBub2RlLnRvcCA9ICgpID0+IG5ld1k7XG4gICAgICAgICAgICBpZiAobm9kZS5yaWdodCkgbm9kZS5yaWdodCA9ICgpID0+IG5ld1ggKyBuZXdXaWR0aDtcbiAgICAgICAgICAgIGlmIChub2RlLmJvdHRvbSkgbm9kZS5ib3R0b20gPSAoKSA9PiBuZXdZICsgbmV3SGVpZ2h0O1xuXG4gICAgICAgICAgICBjb25zb2xlLmxvZygn4pyFIE5vZGUgdXBkYXRlZCAtIEN1cnJlbnQgd2lkdGgoKTonLCBub2RlLndpZHRoKCksICdDdXJyZW50IGhlaWdodCgpOicsIG5vZGUuaGVpZ2h0KCkpO1xuXG4gICAgICAgICAgICBjb25zdCBub2RlRWxlbWVudCA9IHRoaXMubW9kZWxTZXJ2aWNlLm5vZGVzLmdldEh0bWxFbGVtZW50KG5vZGUuaWQpO1xuICAgICAgICAgICAgaWYgKG5vZGVFbGVtZW50KSB7XG4gICAgICAgICAgICAgICAgbm9kZUVsZW1lbnQuc3R5bGUud2lkdGggPSBuZXdXaWR0aCArICdweCc7XG4gICAgICAgICAgICAgICAgbm9kZUVsZW1lbnQuc3R5bGUuaGVpZ2h0ID0gbmV3SGVpZ2h0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICBjb25zb2xlLmxvZygn8J+OqCBET00gZWxlbWVudCB1cGRhdGVkIHdpdGggbmV3IGRpbWVuc2lvbnMnKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ+KdjCBOb2RlIGVsZW1lbnQgbm90IGZvdW5kIGZvciBJRDonLCBub2RlLmlkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgdGhpcy5tb2RlbFNlcnZpY2Uubm90aWZ5TW9kZWxDaGFuZ2VkKCk7XG4gICAgICAgICAgICBjb25zb2xlLmxvZygn8J+ToiBNb2RlbCBjaGFuZ2Ugbm90aWZpZWQnKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBoYW5kbGVNb3VzZXVwKGV2ZW50OiBNb3VzZUV2ZW50KSB7XG4gICAgICAgIGlmICh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZVN0YXJ0ZWQpIHtcbiAgICAgICAgICAgIHRoaXMucmVzaXplZW5kKGV2ZW50KTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHB1YmxpYyByZXNpemVlbmQoZXZlbnQ6IE1vdXNlRXZlbnQpIHtcbiAgICAgICAgY29uc29sZS5sb2coJ/CflJogUkVTSVpFIEVORCcpO1xuICAgICAgICB0aGlzLmFwcGx5RnVuY3Rpb24oKCkgPT4ge1xuICAgICAgICAgICAgLy8gQ2xlYW4gdXAgZXZlbnQgbGlzdGVuZXJzXG4gICAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdtb3VzZW1vdmUnLCB0aGlzLmhhbmRsZU1vdXNlbW92ZS5iaW5kKHRoaXMpKTtcbiAgICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ21vdXNldXAnLCB0aGlzLmhhbmRsZU1vdXNldXAuYmluZCh0aGlzKSk7XG5cbiAgICAgICAgICAgIC8vIFJlc3RvcmUgc3R5bGVzXG4gICAgICAgICAgICBkb2N1bWVudC5ib2R5LnN0eWxlLnVzZXJTZWxlY3QgPSAnJztcbiAgICAgICAgICAgIGRvY3VtZW50LmJvZHkuc3R5bGUuY3Vyc29yID0gJyc7XG5cbiAgICAgICAgICAgIGlmICh0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZVN0YXJ0ZWQgJiYgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVkTm9kZSkge1xuICAgICAgICAgICAgICAgIC8vIEZpbmFsIHVwZGF0ZSB0byBlbnN1cmUgYm91bmRzIGFyZSByZXNwZWN0ZWRcbiAgICAgICAgICAgICAgICBjb25zdCBub2RlID0gdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVkTm9kZTtcbiAgICAgICAgICAgICAgICBjb25zdCBjdXJyZW50V2lkdGggPSBub2RlLndpZHRoID8gbm9kZS53aWR0aCgpIDogMDtcbiAgICAgICAgICAgICAgICBjb25zdCBjdXJyZW50SGVpZ2h0ID0gbm9kZS5oZWlnaHQgPyBub2RlLmhlaWdodCgpIDogMDtcblxuICAgICAgICAgICAgICAgIGlmIChub2RlLndpZHRoKSB7XG4gICAgICAgICAgICAgICAgICAgIG5vZGUud2lkdGggPSAoKSA9PiB0aGlzLmdldEJvdW5kZWRXaWR0aChjdXJyZW50V2lkdGgpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBpZiAobm9kZS5oZWlnaHQpIHtcbiAgICAgICAgICAgICAgICAgICAgbm9kZS5oZWlnaHQgPSAoKSA9PiB0aGlzLmdldEJvdW5kZWRIZWlnaHQoY3VycmVudEhlaWdodCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGNvbnN0IGZpbmFsV2lkdGggPSBNYXRoLm1heCh0aGlzLm1pbk5vZGVXaWR0aCwgY3VycmVudFdpZHRoKTtcbiAgICAgICAgICAgICAgICBjb25zdCBmaW5hbEhlaWdodCA9IE1hdGgubWF4KHRoaXMubWluTm9kZUhlaWdodCwgY3VycmVudEhlaWdodCk7XG4gICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ/Cfjq8gRmluYWwgZGltZW5zaW9ucyAtIFdpZHRoOicsIG5vZGUud2lkdGgoKSwgJ0hlaWdodDonLCBub2RlLmhlaWdodCgpKTtcblxuICAgICAgICAgICAgICAgIGNvbnN0IG5vZGVFbGVtZW50ID0gdGhpcy5tb2RlbFNlcnZpY2Uubm9kZXMuZ2V0SHRtbEVsZW1lbnQobm9kZS5pZCk7XG4gICAgICAgICAgICAgICAgaWYgKG5vZGVFbGVtZW50KSB7XG4gICAgICAgICAgICAgICAgICAgIG5vZGVFbGVtZW50LnN0eWxlLndpZHRoID0gZmluYWxXaWR0aCArICdweCc7XG4gICAgICAgICAgICAgICAgICAgIG5vZGVFbGVtZW50LnN0eWxlLmhlaWdodCA9IGZpbmFsSGVpZ2h0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICAgICAgY29uc29sZS5sb2coJ/Cfjq8gRmluYWwgZGltZW5zaW9ucyBhcHBsaWVkIHRvIERPTScpO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIHRoaXMubW9kZWxTZXJ2aWNlLm5vdGlmeU1vZGVsQ2hhbmdlZCgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCByZXNpemUgc2NvcGVcbiAgICAgICAgICAgIHRoaXMubm9kZVJlc2l6aW5nU2NvcGUucmVzaXplU3RhcnRlZCA9IGZhbHNlO1xuICAgICAgICAgICAgdGhpcy5ub2RlUmVzaXppbmdTY29wZS5yZXNpemVkTm9kZSA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLm5vZGVSZXNpemluZ1Njb3BlLnJlc2l6ZUhhbmRsZSA9IG51bGw7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgIH1cblxuICAgIHByaXZhdGUgZ2V0UmVzaXplQ3Vyc29yKGhhbmRsZVR5cGU6IFJlc2l6ZUhhbmRsZVR5cGUpOiBzdHJpbmcge1xuICAgICAgICBzd2l0Y2ggKGhhbmRsZVR5cGUpIHtcbiAgICAgICAgICAgIGNhc2UgJ2Vhc3QnOlxuICAgICAgICAgICAgY2FzZSAnd2VzdCc6XG4gICAgICAgICAgICAgICAgcmV0dXJuICdldy1yZXNpemUnO1xuICAgICAgICAgICAgY2FzZSAnbm9ydGgnOlxuICAgICAgICAgICAgY2FzZSAnc291dGgnOlxuICAgICAgICAgICAgICAgIHJldHVybiAnbnMtcmVzaXplJztcbiAgICAgICAgICAgIGNhc2UgJ25vcnRoZWFzdCc6XG4gICAgICAgICAgICBjYXNlICdzb3V0aHdlc3QnOlxuICAgICAgICAgICAgICAgIHJldHVybiAnbmVzdy1yZXNpemUnO1xuICAgICAgICAgICAgY2FzZSAnbm9ydGh3ZXN0JzpcbiAgICAgICAgICAgIGNhc2UgJ3NvdXRoZWFzdCc6XG4gICAgICAgICAgICAgICAgcmV0dXJuICdud3NlLXJlc2l6ZSc7XG4gICAgICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgICAgICAgIHJldHVybiAnZGVmYXVsdCc7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBwdWJsaWMgY3JlYXRlUmVzaXplSGFuZGxlcyhub2RlRWxlbWVudDogSFRNTEVsZW1lbnQsIG5vZGU6IEZjTm9kZSk6IHZvaWQge1xuICAgICAgICBpZiAoIW5vZGUucmVzaXphYmxlKSB7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBoYW5kbGVzOiBSZXNpemVIYW5kbGVUeXBlW10gPSBbXG4gICAgICAgICAgICAnbm9ydGgnLCAnc291dGgnLCAnZWFzdCcsICd3ZXN0JyxcbiAgICAgICAgICAgICdub3J0aGVhc3QnLCAnbm9ydGh3ZXN0JywgJ3NvdXRoZWFzdCcsICdzb3V0aHdlc3QnXG4gICAgICAgIF07XG5cbiAgICAgICAgaGFuZGxlcy5mb3JFYWNoKGhhbmRsZSA9PiB7XG4gICAgICAgICAgICBjb25zdCBoYW5kbGVFbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgICAgICBoYW5kbGVFbGVtZW50LmNsYXNzTmFtZSA9IGBmYy1yZXNpemUtaGFuZGxlIGZjLXJlc2l6ZS0ke2hhbmRsZX1gO1xuICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5wb3NpdGlvbiA9ICdhYnNvbHV0ZSc7XG4gICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmJhY2tncm91bmQgPSAndHJhbnNwYXJlbnQnO1xuICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS56SW5kZXggPSAnMTAnO1xuXG4gICAgICAgICAgICAvLyBQb3NpdGlvbiB0aGUgaGFuZGxlXG4gICAgICAgICAgICB0aGlzLnBvc2l0aW9uUmVzaXplSGFuZGxlKGhhbmRsZUVsZW1lbnQsIGhhbmRsZSk7XG5cbiAgICAgICAgICAgIC8vIEFkZCBldmVudCBsaXN0ZW5lclxuICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWRvd24nLCAoZXZlbnQpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLnJlc2l6ZXN0YXJ0KGV2ZW50LCBub2RlLCBoYW5kbGUpO1xuICAgICAgICAgICAgfSk7XG5cbiAgICAgICAgICAgIG5vZGVFbGVtZW50LmFwcGVuZENoaWxkKGhhbmRsZUVsZW1lbnQpO1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICBwcml2YXRlIHBvc2l0aW9uUmVzaXplSGFuZGxlKGhhbmRsZUVsZW1lbnQ6IEhUTUxFbGVtZW50LCBoYW5kbGVUeXBlOiBSZXNpemVIYW5kbGVUeXBlKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHNpemUgPSA4O1xuICAgICAgICBjb25zdCBvZmZzZXQgPSAtc2l6ZSAvIDI7XG5cbiAgICAgICAgc3dpdGNoIChoYW5kbGVUeXBlKSB7XG4gICAgICAgICAgICBjYXNlICdub3J0aCc6XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS50b3AgPSAnMCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5sZWZ0ID0gJzUwJSc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlWCgtNTAlKSc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS53aWR0aCA9IHNpemUgKyAncHgnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuaGVpZ2h0ID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5jdXJzb3IgPSAnbnMtcmVzaXplJztcbiAgICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIGNhc2UgJ3NvdXRoJzpcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmJvdHRvbSA9ICcwJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmxlZnQgPSAnNTAlJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnRyYW5zZm9ybSA9ICd0cmFuc2xhdGVYKC01MCUpJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLndpZHRoID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5oZWlnaHQgPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmN1cnNvciA9ICducy1yZXNpemUnO1xuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgY2FzZSAnZWFzdCc6XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5yaWdodCA9ICcwJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnRvcCA9ICc1MCUnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUudHJhbnNmb3JtID0gJ3RyYW5zbGF0ZVkoLTUwJSknO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUud2lkdGggPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmhlaWdodCA9IHNpemUgKyAncHgnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuY3Vyc29yID0gJ2V3LXJlc2l6ZSc7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICBjYXNlICd3ZXN0JzpcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmxlZnQgPSAnMCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS50b3AgPSAnNTAlJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnRyYW5zZm9ybSA9ICd0cmFuc2xhdGVZKC01MCUpJztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLndpZHRoID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5oZWlnaHQgPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmN1cnNvciA9ICdldy1yZXNpemUnO1xuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgY2FzZSAnbm9ydGhlYXN0JzpcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnRvcCA9IG9mZnNldCArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5yaWdodCA9IG9mZnNldCArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS53aWR0aCA9IHNpemUgKyAncHgnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuaGVpZ2h0ID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5jdXJzb3IgPSAnbmVzdy1yZXNpemUnO1xuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgY2FzZSAnbm9ydGh3ZXN0JzpcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnRvcCA9IG9mZnNldCArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5sZWZ0ID0gb2Zmc2V0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLndpZHRoID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5oZWlnaHQgPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmN1cnNvciA9ICdud3NlLXJlc2l6ZSc7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICBjYXNlICdzb3V0aGVhc3QnOlxuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuYm90dG9tID0gb2Zmc2V0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLnJpZ2h0ID0gb2Zmc2V0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLndpZHRoID0gc2l6ZSArICdweCc7XG4gICAgICAgICAgICAgICAgaGFuZGxlRWxlbWVudC5zdHlsZS5oZWlnaHQgPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmN1cnNvciA9ICdud3NlLXJlc2l6ZSc7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICBjYXNlICdzb3V0aHdlc3QnOlxuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuYm90dG9tID0gb2Zmc2V0ICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmxlZnQgPSBvZmZzZXQgKyAncHgnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUud2lkdGggPSBzaXplICsgJ3B4JztcbiAgICAgICAgICAgICAgICBoYW5kbGVFbGVtZW50LnN0eWxlLmhlaWdodCA9IHNpemUgKyAncHgnO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVsZW1lbnQuc3R5bGUuY3Vyc29yID0gJ25lc3ctcmVzaXplJztcbiAgICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgIH1cbn1cblxuZXhwb3J0IGludGVyZmFjZSBOb2RlUmVzaXppbmdTY29wZSB7XG4gICAgcmVzaXplU3RhcnRlZDogYm9vbGVhbjtcbiAgICByZXNpemVFbGVtZW50OiBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgcmVzaXplZE5vZGU6IEZjTm9kZSB8IG51bGw7XG4gICAgcmVzaXplSGFuZGxlOiBSZXNpemVIYW5kbGVUeXBlIHwgbnVsbDtcbiAgICBvcmlnaW5hbFdpZHRoOiBudW1iZXI7XG4gICAgb3JpZ2luYWxIZWlnaHQ6IG51bWJlcjtcbiAgICBvcmlnaW5hbFg6IG51bWJlcjtcbiAgICBvcmlnaW5hbFk6IG51bWJlcjtcbiAgICBzdGFydFg6IG51bWJlcjtcbiAgICBzdGFydFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBOb2RlUmVzaXplU2NvcGUge1xuICAgIHJlc2l6ZUVsZW1lbnQ6IEhUTUxFbGVtZW50IHwgbnVsbDtcbn1cblxuZXhwb3J0IHR5cGUgUmVzaXplSGFuZGxlVHlwZSA9XG4gICAgfCAnbm9ydGgnIHwgJ3NvdXRoJyB8ICdlYXN0JyB8ICd3ZXN0J1xuICAgIHwgJ25vcnRoZWFzdCcgfCAnbm9ydGh3ZXN0JyB8ICdzb3V0aGVhc3QnIHwgJ3NvdXRod2VzdCc7Il19