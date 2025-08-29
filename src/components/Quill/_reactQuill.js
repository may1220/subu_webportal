import React from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import './quill.css';
import Quill from 'quill';

const Size =  Quill.import('attributors/style/size');
const fontSize = ['8px', '10px', '12px', '14px', '16px', '18px', '20px', '22px', '24px', '26px']
const headerSize = [1, 2, 3, 4, 5, 6]


Size.whitelist = fontSize;
Quill.register(Size, true);


const ReactQuillCustom = ({initialValue, handler, showFontSize = false, showColorBtn = false, showImageBtn = false, showVideoBtn = false, showUnderlineBtn = false, props}) => {
  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'list',
    'link',
    'video',
    'image',
    'color',
  ];

  const modules = {
    toolbar: {
      container: '#toolbar',
    },
    clipboard: {
      matchVisual: false,
    },
  };

  return (
    <div>
      <div id="toolbar">
        <select className="ql-header">
          {
            headerSize.map(item => (
                <option key={item} value={item} >{`Heading ${item}`}</option>
            ))
          }
          <option selected></option>
        </select>
        <button className="ql-bold"></button>
        <button className="ql-italic"></button>
       { showUnderlineBtn && <button className="ql-underline"></button>}
        {
            showFontSize &&  <select className="ql-size">
            <option selected value={'13px'}>Font Size</option>
            {
              fontSize.map((item, index) => {
                return <option key={index} value={item} >{item.slice(0, -2)}</option>
              })
            }
          </select>
        }
        { showColorBtn && <select className="ql-color"></select>}
        <button className="ql-list" value="ordered"></button>
        <button className="ql-list" value="bullet"></button>
        <button className="ql-link"></button>
        { showImageBtn && <button className="ql-image"></button>}
        { showVideoBtn && <button className="ql-video"></button> }
      </div>
      <ReactQuill
        theme="snow"
        defaultValue={initialValue ?? ''}
        formats={formats}
        modules={modules}
        style={{
          width: '100%',
          minWidth: '450px',
          wordBreak: 'break-word',
          wordWrap: 'break-word'
        }}
        placeholder="Type your article content here."
        onChange={handler}
        {...props}
        className="auto-wrap-editor"
      />
    </div>
  );
};

export default ReactQuillCustom;
