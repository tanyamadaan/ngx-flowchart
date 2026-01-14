import {
  AfterViewInit,
  Component,
  ComponentFactoryResolver,
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import {
  FC_NODE_COMPONENT_CONFIG,
  FcCallbacks,
  FcConnector,
  FcNode,
  FcNodeComponentConfig,
  FcNodeRectInfo,
  FlowchartConstants,
  UserNodeCallbacks
} from './ngx-flowchart.models';
import { FcModelService } from './model.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'fc-node',
  // template: '<ng-template #nodeContent></ng-template>',
  template: `
    <ng-template #nodeContent></ng-template>
    <div class="fc-resize-handle fc-resize-se" *ngIf="node.resizable" 
       (mousedown)="resizestart($event)"></div>
  `,
  styleUrls: ['./node.component.scss']
})
export class FcNodeContainerComponent implements OnInit, AfterViewInit, OnChanges {

  @Input()
  callbacks: FcCallbacks;

  @Input()
  userNodeCallbacks: UserNodeCallbacks;

  @Input()
  node: FcNode;

  @Input()
  selected: boolean;

  @Input()
  edit: boolean;

  @Input()
  underMouse: boolean;

  @Input()
  mouseOverConnector: FcConnector;

  @Input()
  modelservice: FcModelService;

  @Input()
  dragging: boolean;

  @Input()
  resizing: boolean;

  @HostBinding('attr.id')
  get nodeId(): string {
    return this.node.id;
  }

  @HostBinding('style.top')
  get top(): string {
    return this.node.y + 'px';
  }

  @HostBinding('style.left')
  get left(): string {
    return this.node.x + 'px';
  }

  @HostBinding('style.width')
  get width(): string {
    if (this.node.width() || this.node.width() > 0) {
      return this.node.width() + 'px';
    }
    else {
      return 150 + 'px'
    }
  }

  @HostBinding('style.height')
  get height(): string {
    if (this.node.height() || this.node.height() > 0) {
      return this.node.height() + 'px';
    }
    else {
      return 32 + 'px'
    }
  }

  nodeComponent: FcNodeComponent;

  @ViewChild('nodeContent', { read: ViewContainerRef, static: true }) nodeContentContainer: ViewContainerRef;

  private _resizeObserver?: ResizeObserver;
  private _resizing = false;
  private _startX = 0;
  private _startY = 0;
  private _startWidth = 0;
  private _startHeight = 0;
  // Add helper method to detect default functions
  private isDefaultDimensionFunction(func: any): boolean {
    const funcString = func.toString();
    return funcString.includes('offsetWidth') || funcString.includes('offsetHeight');
  }

  constructor(@Inject(FC_NODE_COMPONENT_CONFIG) private nodeComponentConfig: FcNodeComponentConfig,
    private elementRef: ElementRef<HTMLElement>,
    private componentFactoryResolver: ComponentFactoryResolver) {
  }

  ngOnInit(): void {
    console.log('🔍 NODE INIT - ID:', this.node.id, 'Resizable:', this.node.resizable);
    if (!this.userNodeCallbacks) {
      this.userNodeCallbacks = {};
    }
    this.userNodeCallbacks.nodeEdit = this.userNodeCallbacks.nodeEdit || (() => { });
    this.userNodeCallbacks.doubleClick = this.userNodeCallbacks.doubleClick || (() => { });
    this.userNodeCallbacks.mouseDown = this.userNodeCallbacks.mouseDown || (() => { });
    this.userNodeCallbacks.mouseEnter = this.userNodeCallbacks.mouseEnter || (() => { });
    this.userNodeCallbacks.mouseLeave = this.userNodeCallbacks.mouseLeave || (() => { });

    const element = $(this.elementRef.nativeElement);
    // console.log('📏 Element dimensions on init - Width:', this.node.width(),
    //   'Height:', this.node.height());
    element.addClass(FlowchartConstants.nodeClass);
    if (!this.node.readonly) {
      element.attr('draggable', 'true');
    }
    if (this.node.resizable) {
      element.attr('resizable', 'true');
    }
    this.updateNodeClass();
    this.modelservice.nodes.setHtmlElement(this.node.id, element[0]);
    this.nodeContentContainer.clear();
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(this.nodeComponentConfig.nodeComponentType);
    const componentRef = this.nodeContentContainer.createComponent(componentFactory);
    this.nodeComponent = componentRef.instance;
    this.nodeComponent.callbacks = this.callbacks;
    this.nodeComponent.userNodeCallbacks = this.userNodeCallbacks;
    this.nodeComponent.node = this.node;
    this.nodeComponent.modelservice = this.modelservice;
    this.nodeComponent.width = this.elementRef.nativeElement.offsetWidth;
    this.nodeComponent.height = this.elementRef.nativeElement.offsetHeight;
    this.updateNodeComponent();
    console.log("this.elementRef.nativeElement", this.elementRef.nativeElement)


    // Setup nodeRectInfo to always reflect DOM size
    this.nodeComponent.nodeRectInfo = {
      top: () => this.node.y ?? 0,
      left: () => this.node.x ?? 0,
      bottom: () => (this.node.y ?? 0) + (this.elementRef?.nativeElement?.offsetHeight ?? 0),
      right: () => (this.node.x ?? 0) + (this.elementRef?.nativeElement?.offsetWidth ?? 0),
      width: () => this.elementRef?.nativeElement?.offsetWidth ?? 150,
      height: () => this.elementRef?.nativeElement?.offsetHeight ?? 32,
      resizable: this.node?.resizable
    };

    console.log("this.nodeComponent.nodeRectInfo.width()", this.nodeComponent.nodeRectInfo.width());
    console.log("this.elementRef?.nativeElement?.offsetWidth", this.elementRef?.nativeElement?.offsetWidth)
    console.log("From lib: resizable", this.nodeComponent.nodeRectInfo.resizable);

    // WITH: Only set if no custom function exists
    if (typeof this.node.width !== 'function' || this.isDefaultDimensionFunction(this.node.width)) {
      console.log("No custom function")
      this.node.width = this.nodeComponent.nodeRectInfo.width.bind(this.nodeComponent.nodeRectInfo);

    }
    if (typeof this.node.height !== 'function' || this.isDefaultDimensionFunction(this.node.height)) {
      this.node.height = this.nodeComponent.nodeRectInfo.height.bind(this.nodeComponent.nodeRectInfo);
    }


    // this.node.width = this.nodeComponent.nodeRectInfo.width.bind(this.nodeComponent.nodeRectInfo);
    // this.node.height = this.nodeComponent.nodeRectInfo.height.bind(this.nodeComponent.nodeRectInfo);
  }

  ngAfterViewInit(): void {
    // Observe changes in size and update node width/height automatically
    if (this.elementRef?.nativeElement) {
      this._resizeObserver = new ResizeObserver(() => {
        if (this.node.resizable) {
          console.log("Inside ResizeObserver");
          // this.node.width = this.nodeComponent.nodeRectInfo.width.bind(this.nodeComponent.nodeRectInfo);
          // this.node.height = this.nodeComponent.nodeRectInfo.height.bind(this.nodeComponent.nodeRectInfo);
          if (!this.node.width || typeof this.node.width !== 'function') {
            this.node.width = this.nodeComponent.nodeRectInfo.width.bind(this.nodeComponent.nodeRectInfo);
          }
          if (!this.node.height || typeof this.node.height !== 'function') {
            this.node.height = this.nodeComponent.nodeRectInfo.height.bind(this.nodeComponent.nodeRectInfo);
          }
        }
      });
      this._resizeObserver.observe(this.elementRef.nativeElement);
    }
    console.log('🔍 NODE AFTER VIEW INIT - ID:', this.node.id);
    console.log('📏 Final dimensions - Width:', this.node.width(),
      'Height:', this.node.height());
    console.log('node style', this.elementRef.nativeElement.style)

    // this.nodeComponent.width = this.elementRef.nativeElement.offsetWidth;
    // this.nodeComponent.height = this.elementRef.nativeElement.offsetHeight;
    if (typeof this.node.width !== 'function') {
      this.node.width = this.nodeComponent.nodeRectInfo.width.bind(this.nodeComponent.nodeRectInfo);
      console.log("this.node.width", this.node.width())
      console.log("this.nodeComponent.nodeRectInfo", this.nodeComponent.nodeRectInfo)
    }
    if (typeof this.node.height !== 'function') {
      this.node.height = this.nodeComponent.nodeRectInfo.height.bind(this.nodeComponent.nodeRectInfo);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    let updateNode = false;
    for (const propName of Object.keys(changes)) {
      const change = changes[propName];
      if (!change.firstChange && change.currentValue !== change.previousValue) {
        if (['selected', 'edit', 'underMouse', 'mouseOverConnector', 'dragging', 'resizing'].includes(propName)) {
          updateNode = true;
        }
      }
    }
    if (updateNode) {
      this.updateNodeClass();
      this.updateNodeComponent();
    }
  }

  private updateNodeClass() {
    const element = $(this.elementRef.nativeElement);
    this.toggleClass(element, FlowchartConstants.selectedClass, this.selected);
    this.toggleClass(element, FlowchartConstants.editClass, this.edit);
    this.toggleClass(element, FlowchartConstants.hoverClass, this.underMouse);
    this.toggleClass(element, FlowchartConstants.draggingClass, this.dragging);
    this.toggleClass(element, FlowchartConstants.resizingClass, this.resizing);
  }

  private updateNodeComponent() {
    this.nodeComponent.selected = this.selected;
    this.nodeComponent.edit = this.edit;
    this.nodeComponent.underMouse = this.underMouse;
    this.nodeComponent.mouseOverConnector = this.mouseOverConnector;
    this.nodeComponent.dragging = this.dragging;
    this.nodeComponent.resizing = this.resizing;
  }

  private toggleClass(element: JQuery<HTMLElement>, clazz: string, set: boolean) {
    if (set) {
      element.addClass(clazz);
    } else {
      element.removeClass(clazz);
    }
  }

  @HostListener('mousedown', ['$event'])
  mousedown(event: MouseEvent) {
    event.stopPropagation();
  }

  @HostListener('dragstart', ['$event'])
  dragstart(event: Event | any) {
    if (!this.node.readonly) {
      this.callbacks.nodeDragstart(event, this.node);
    }
  }

  @HostListener('dragend', ['$event'])
  dragend(event: Event | any) {
    if (!this.node.readonly) {
      this.callbacks.nodeDragend(event);
    }
  }

  @HostListener('click', ['$event'])
  click(event: MouseEvent) {
    if (!this.node.readonly) {
      this.callbacks.nodeClicked(event, this.node);
    }
  }

  @HostListener('mouseover', ['$event'])
  mouseover(event: MouseEvent) {
    if (!this.node.readonly) {
      this.callbacks.nodeMouseOver(event, this.node);
    }
  }

  @HostListener('mouseout', ['$event'])
  mouseout(event: MouseEvent) {
    if (!this.node.readonly) {
      this.callbacks.nodeMouseOut(event, this.node);
    }
  }

  @HostListener('resizestart', ['$event'])
  resizestart(event: MouseEvent) {
    console.log('👆 Resize handle clicked on node:', this.node.id);
    if (!this.node.readonly && this.node.resizable) {
      console.log('➡️  Forwarding to resize service');
      this.callbacks.nodeResizestart(event, this.node);
    } else {
      console.log('❌ Not forwarding - readonly:', this.node.readonly, 'resizable:', this.node.resizable);
    }
  }

}

@Directive()
// tslint:disable-next-line:directive-class-suffix
export abstract class FcNodeComponent implements OnInit {

  @Input()
  callbacks: FcCallbacks;

  @Input()
  userNodeCallbacks: UserNodeCallbacks;

  @Input()
  node: FcNode;

  @Input()
  selected: boolean;

  @Input()
  edit: boolean;

  @Input()
  underMouse: boolean;

  @Input()
  mouseOverConnector: FcConnector;

  @Input()
  modelservice: FcModelService;

  @Input()
  dragging: boolean;

  @Input()
  resizing: boolean;

  flowchartConstants = FlowchartConstants;

  width: number;

  height: number;

  nodeRectInfo: FcNodeRectInfo = {
    top: () => this.node.y,

    left: () => this.node.x,

    bottom: () => this.node.y + this.height,

    right: () => this.node.x + this.width,

    width: () => this.width,

    height: () => this.height
  };

  ngOnInit(): void {
  }

}
