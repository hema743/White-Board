import { useRef, useState, useEffect, useCallback } from 'react';
import { Stage, Layer, Line, Rect, Circle, Arrow, Text, Transformer, Group } from 'react-konva';
import useBoardStore from '../store/useBoardStore';
import {
  emitShapeCreate,
  emitShapeUpdate,
  emitShapeDelete,
  emitCursorMove,
  emitSelectionUpdate,
} from '../hooks/useSocketRoom';

const GRID_SIZE = 20;

function genId(type) {
  return `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function snap(val, enabled) {
  return enabled ? Math.round(val / GRID_SIZE) * GRID_SIZE : val;
}

export default function CanvasBoard({ roomCode, stageRef, containerSize }) {
  const {
    shapes,
    tool,
    strokeColor,
    fillColor,
    strokeWidth,
    opacity,
    strokeStyle,
    zoom,
    stagePos,
    showGrid,
    snapToGrid,
    background,
    selectedIds,
    setStagePos,
    setZoom,
    addShape,
    updateShape,
    setSelectedIds,
    peerCursors,
  } = useBoardStore();

  const [drawingShape, setDrawingShape] = useState(null);
  const [editingTextId, setEditingTextId] = useState(null);
  const isDrawing = useRef(false);
  const trRef = useRef(null);
  const layerRef = useRef(null);
  const shapeRefs = useRef({});

  useEffect(() => {
    if (trRef.current && layerRef.current) {
      const nodes = selectedIds.map((id) => shapeRefs.current[id]).filter(Boolean);
      trRef.current.nodes(nodes);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [selectedIds, shapes]);

  const dashArray = (style) => (style === 'dashed' ? [10, 6] : style === 'dotted' ? [2, 6] : undefined);

  const getRelativePointer = () => {
    const stage = stageRef.current;
    const pos = stage.getPointerPosition();
    const transform = stage.getAbsoluteTransform().copy().invert();
    return transform.point(pos);
  };

  const handleMouseDown = (e) => {
    const clickedOnEmpty = e.target === e.target.getStage() || e.target.attrs.name === 'bg-rect';
    const pos = getRelativePointer();

    if (tool === 'select') {
      if (clickedOnEmpty) setSelectedIds([]);
      return;
    }

    isDrawing.current = true;
    const id = genId(tool);
    const common = { id, zIndex: shapes.length, opacity, createdAt: Date.now() };

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      setDrawingShape({
        ...common,
        type: tool,
        points: [pos.x, pos.y],
        stroke: tool === 'eraser' ? background : strokeColor,
        strokeWidth: tool === 'highlighter' ? strokeWidth * 3 : tool === 'eraser' ? strokeWidth * 4 : strokeWidth,
        opacity: tool === 'highlighter' ? 0.4 : opacity,
        dash: dashArray(strokeStyle),
      });
    } else if (['rect', 'circle', 'line', 'arrow'].includes(tool)) {
      setDrawingShape({
        ...common,
        type: tool,
        x: snap(pos.x, snapToGrid),
        y: snap(pos.y, snapToGrid),
        width: 0,
        height: 0,
        points: [pos.x, pos.y, pos.x, pos.y],
        stroke: strokeColor,
        fill: fillColor,
        strokeWidth,
        dash: dashArray(strokeStyle),
      });
    } else if (tool === 'text') {
      const shape = {
        ...common,
        type: 'text',
        x: pos.x,
        y: pos.y,
        text: 'Double-click to edit',
        fontSize: 20,
        fill: strokeColor,
        width: 220,
      };
      addShape(shape);
      emitShapeCreate(roomCode, shape);
      useBoardStore.getState().setTool('select');
      isDrawing.current = false;
    } else if (tool === 'sticky') {
      const colors = ['#FDE68A', '#FCA5A5', '#A7F3D0', '#BFDBFE', '#DDD6FE'];
      const shape = {
        ...common,
        type: 'sticky',
        x: snap(pos.x, snapToGrid),
        y: snap(pos.y, snapToGrid),
        width: 180,
        height: 180,
        text: 'Sticky note',
        fill: colors[Math.floor(Math.random() * colors.length)],
      };
      addShape(shape);
      emitShapeCreate(roomCode, shape);
      useBoardStore.getState().setTool('select');
      isDrawing.current = false;
    }
  };

  const handleMouseMove = () => {
    const pos = getRelativePointer();
    emitCursorMove(pos.x, pos.y);

    if (!isDrawing.current || !drawingShape) return;

    if (['pen', 'highlighter', 'eraser'].includes(drawingShape.type)) {
      setDrawingShape((s) => ({ ...s, points: [...s.points, pos.x, pos.y] }));
    } else if (drawingShape.type === 'rect' || drawingShape.type === 'circle') {
      setDrawingShape((s) => ({
        ...s,
        width: snap(pos.x, snapToGrid) - s.x,
        height: snap(pos.y, snapToGrid) - s.y,
      }));
    } else if (drawingShape.type === 'line' || drawingShape.type === 'arrow') {
      setDrawingShape((s) => ({
        ...s,
        points: [s.points[0], s.points[1], pos.x, pos.y],
      }));
    }
  };

  const handleMouseUp = () => {
    if (isDrawing.current && drawingShape) {
      addShape(drawingShape);
      emitShapeCreate(roomCode, drawingShape);
      setDrawingShape(null);
    }
    isDrawing.current = false;
  };

  const handleWheel = (e) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const oldScale = zoom;
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stagePos.x) / oldScale,
      y: (pointer.y - stagePos.y) / oldScale,
    };

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = direction > 0 ? oldScale * 1.08 : oldScale / 1.08;
    const clamped = Math.min(Math.max(newScale, 0.1), 5);

    setZoom(clamped);
    setStagePos({
      x: pointer.x - mousePointTo.x * clamped,
      y: pointer.y - mousePointTo.y * clamped,
    });
  };

  const handleShapeSelect = (id, e) => {
    if (tool !== 'select') return;
    e.cancelBubble = true;
    const isMulti = e.evt?.shiftKey;
    let next;
    if (isMulti) {
      next = selectedIds.includes(id) ? selectedIds.filter((s) => s !== id) : [...selectedIds, id];
    } else {
      next = [id];
    }
    setSelectedIds(next);
    emitSelectionUpdate(next);
  };

  const handleDragEnd = (shape, e) => {
    const updated = { ...shape, x: snap(e.target.x(), snapToGrid), y: snap(e.target.y(), snapToGrid) };
    updateShape(shape.id, updated, { record: true });
    emitShapeUpdate(roomCode, updated);
  };

  const handleTransformEnd = (shape, e) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    const updated = {
      ...shape,
      x: node.x(),
      y: node.y(),
      width: Math.max(5, (shape.width || node.width()) * scaleX),
      height: Math.max(5, (shape.height || node.height()) * scaleY),
      rotation: node.rotation(),
    };
    updateShape(shape.id, updated, { record: true });
    emitShapeUpdate(roomCode, updated);
  };

  const renderShape = (shape) => {
    const isSelected = selectedIds.includes(shape.id);
    const commonProps = {
      key: shape.id,
      ref: (node) => (shapeRefs.current[shape.id] = node),
      draggable: tool === 'select',
      onClick: (e) => handleShapeSelect(shape.id, e),
      onTap: (e) => handleShapeSelect(shape.id, e),
      onDragEnd: (e) => handleDragEnd(shape, e),
      onTransformEnd: (e) => handleTransformEnd(shape, e),
      opacity: shape.opacity ?? 1,
      rotation: shape.rotation || 0,
    };

    switch (shape.type) {
      case 'pen':
      case 'highlighter':
      case 'eraser':
        return (
          <Line
            {...commonProps}
            points={shape.points}
            stroke={shape.stroke}
            strokeWidth={shape.strokeWidth}
            dash={shape.dash}
            lineCap="round"
            lineJoin="round"
            tension={0.4}
            globalCompositeOperation={shape.type === 'eraser' ? 'destination-out' : 'source-over'}
          />
        );
      case 'rect':
        return (
          <Rect
            {...commonProps}
            x={shape.x}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            stroke={shape.stroke}
            strokeWidth={shape.strokeWidth}
            fill={shape.fill === 'transparent' ? undefined : shape.fill}
            dash={shape.dash}
            cornerRadius={4}
            shadowBlur={isSelected ? 8 : 0}
          />
        );
      case 'circle': {
        const radius = Math.max(Math.abs(shape.width), Math.abs(shape.height)) / 2;
        return (
          <Circle
            {...commonProps}
            x={shape.x + shape.width / 2}
            y={shape.y + shape.height / 2}
            radius={radius}
            stroke={shape.stroke}
            strokeWidth={shape.strokeWidth}
            fill={shape.fill === 'transparent' ? undefined : shape.fill}
            dash={shape.dash}
          />
        );
      }
      case 'line':
        return (
          <Line
            {...commonProps}
            points={shape.points}
            stroke={shape.stroke}
            strokeWidth={shape.strokeWidth}
            dash={shape.dash}
            lineCap="round"
          />
        );
      case 'arrow':
        return (
          <Arrow
            {...commonProps}
            points={shape.points}
            stroke={shape.stroke}
            fill={shape.stroke}
            strokeWidth={shape.strokeWidth}
            dash={shape.dash}
            pointerLength={12}
            pointerWidth={12}
          />
        );
      case 'text':
        return (
          <Text
            {...commonProps}
            x={shape.x}
            y={shape.y}
            text={shape.text}
            fontSize={shape.fontSize || 20}
            fill={shape.fill}
            width={shape.width}
            fontFamily="Inter, sans-serif"
            onDblClick={() => setEditingTextId(shape.id)}
            onDblTap={() => setEditingTextId(shape.id)}
          />
        );
      case 'sticky':
        return (
          <Group
            {...commonProps}
            x={shape.x}
            y={shape.y}
            onDblClick={() => setEditingTextId(shape.id)}
            onDblTap={() => setEditingTextId(shape.id)}
          >
            <Rect
              width={shape.width}
              height={shape.height}
              fill={shape.fill}
              cornerRadius={8}
              shadowColor="rgba(0,0,0,0.15)"
              shadowBlur={10}
              shadowOffsetY={4}
            />
            <Text
              text={shape.text}
              width={shape.width - 20}
              height={shape.height - 20}
              x={10}
              y={10}
              fontSize={15}
              fill="#111827"
              fontFamily="Inter, sans-serif"
              wrap="word"
            />
          </Group>
        );
      default:
        return null;
    }
  };

  const editingShape = shapes.find((s) => s.id === editingTextId);

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background }}>
      <Stage
        ref={stageRef}
        width={containerSize.width}
        height={containerSize.height}
        scaleX={zoom}
        scaleY={zoom}
        x={stagePos.x}
        y={stagePos.y}
        draggable={tool === 'select' && selectedIds.length === 0}
        onDragEnd={(e) => {
          if (e.target === stageRef.current) setStagePos({ x: e.target.x(), y: e.target.y() });
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
        onWheel={handleWheel}
      >
        <Layer ref={layerRef}>
          <Rect name="bg-rect" x={-5000} y={-5000} width={10000} height={10000} fill={background} listening />
          {showGrid && <GridLines size={GRID_SIZE} />}
          {shapes.map(renderShape)}
          {drawingShape && renderShape(drawingShape)}
          {tool === 'select' && <Transformer ref={trRef} rotateEnabled boundBoxFunc={(oldBox, newBox) => newBox} />}
          {Object.entries(peerCursors).map(([id, cursor]) => (
            <PeerCursor key={id} cursor={cursor} />
          ))}
        </Layer>
      </Stage>

      {editingShape && (
        <TextEditor
          shape={editingShape}
          zoom={zoom}
          stagePos={stagePos}
          onClose={() => setEditingTextId(null)}
          onSave={(text) => {
            const updated = { ...editingShape, text };
            updateShape(editingShape.id, updated, { record: true });
            emitShapeUpdate(roomCode, updated);
            setEditingTextId(null);
          }}
        />
      )}
    </div>
  );
}

function GridLines({ size }) {
  const lines = [];
  const range = 3000;
  for (let i = -range; i <= range; i += size) {
    lines.push(
      <Line key={`v${i}`} points={[i, -range, i, range]} stroke="#E5E7EB" strokeWidth={0.5} listening={false} />
    );
    lines.push(
      <Line key={`h${i}`} points={[-range, i, range, i]} stroke="#E5E7EB" strokeWidth={0.5} listening={false} />
    );
  }
  return <>{lines}</>;
}

function PeerCursor({ cursor }) {
  if (!cursor?.user) return null;
  return (
    <Group x={cursor.x} y={cursor.y} listening={false}>
      <Line points={[0, 0, 0, 14, 4, 11, 7, 16, 9, 15, 6, 10, 11, 10]} closed fill={cursor.user.color} />
      <Text text={cursor.user.name} x={14} y={2} fontSize={12} fill="white" padding={4} />
      <Rect x={12} y={0} width={cursor.user.name.length * 6.5 + 8} height={18} fill={cursor.user.color} cornerRadius={4} />
      <Text text={cursor.user.name} x={16} y={4} fontSize={11} fill="white" />
    </Group>
  );
}

function TextEditor({ shape, zoom, stagePos, onClose, onSave }) {
  const [value, setValue] = useState(shape.text);
  const isSticky = shape.type === 'sticky';

  return (
    <div
      className="absolute z-20"
      style={{
        left: shape.x * zoom + stagePos.x,
        top: shape.y * zoom + stagePos.y,
        width: (shape.width || 220) * zoom,
      }}
    >
      <textarea
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => onSave(value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !isSticky) {
            e.preventDefault();
            onSave(value);
          }
          if (e.key === 'Escape') onClose();
        }}
        className="w-full resize-none rounded-lg border-2 border-primary p-2 text-sm outline-none"
        style={{
          height: (shape.height || 60) * zoom,
          fontSize: (shape.fontSize || 15) * zoom,
          background: isSticky ? shape.fill : 'white',
        }}
      />
    </div>
  );
}
