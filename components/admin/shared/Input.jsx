import { API } from '@/api'
import { forwardRef, useCallback, useState } from 'react'
import { useMutation } from 'react-query'

/**
 * Input component for handling file input and displaying a label.
 *
 * @param {Object} props - The props for the Input component.
 * @param {string} props.label - The label for the input field.
 * @param {Function} props.onFile - Callback function when a file is selected.
 * @param {File} [props.defaultFile] - The default file to be displayed in the input.
 * @param {boolean} [props.full=false] - Whether the input should take full width.
 * @param {boolean} [props.required=false] - Whether the input is required.
 * @param {boolean} [props.isLoading=false] - Whether the input is in a loading state.
 * @param {Object} [props.rest] - Additional props passed to the input component.
 * @param {React.Ref} ref - React ref for the input element.
 *
 * @returns {JSX.Element} The rendered Input component.
 */

function Input(
  { label, onFile, defaultFile, full, required, isLoading, ...rest },
  ref
) {
  const [previewImage, setPreviewImage] = useState(defaultFile || null)
  const { mutateAsync: uploadFile } = useMutation(API.MISC.UPLOAD_FILE)

  const handleFiles = useCallback(async (files) => {
    isLoading?.(true)
    const [file] = files
    if (!file) return
    setPreviewImage(URL.createObjectURL(file))
    const { data } = await uploadFile([file])
    if (!data?.photo?.[0]?.path) return
    setPreviewImage(data?.photo?.[0]?.path)
    onFile?.(data?.photo?.[0]?.path)
    isLoading?.(false)
  }, [])
  const randId = label + '_id_' + rest.name
  return (
    <div className='adminInput'>
      <label
        style={{
          display: full ? 'block' : 'inline-block',
        }}
        htmlFor={randId}
      >
        {label && (
          <span>
            {label}
            {required && <span style={{ color: 'red' }}>*</span>}
          </span>
        )}
        {rest?.type === 'file' ? (
          <div
            style={{
              minWidth: full ? '100%' : '400px',
            }}
          >
            <img
              width={30}
              height={30}
              src={previewImage || 'https://via.placeholder.com/150'}
              alt=''
            />
            <input
              type='text'
              {...rest}
              ref={ref}
              onChange={({ target }) => handleFiles(target.files)}
            />
          </div>
        ) : (
          <input
            id={randId}
            style={{
              minWidth: full ? '100%' : '400px',
            }}
            type='text'
            {...rest}
            ref={ref}
            {...(rest.type === 'number' ? { min: 0, step: 'any' } : {})}
          />
        )}
      </label>
    </div>
  )
}

export default forwardRef(Input)
