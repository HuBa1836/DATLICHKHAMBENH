import React from 'react';
const CustomTable = ({ headers, data, renderRow }) => {
    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle">
                <thead>
                    <tr>
                        {headers.map((h, i) => <th key={i}>{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {data && data.length > 0 ? (
                        data.map((item, index) => renderRow(item, index))
                    ) : (
                        <tr><td colSpan={headers.length} className="text-center">Không có dữ liệu</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};
export default CustomTable;