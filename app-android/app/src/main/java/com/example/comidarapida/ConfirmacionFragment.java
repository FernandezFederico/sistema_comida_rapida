package com.example.comidarapida;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

public class ConfirmacionFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_confirmacion, container, false);

        int productoId = getArguments() != null
                ? getArguments().getInt("productoId", -1) : -1;
        String metodoPago = getArguments() != null
                ? getArguments().getString("metodoPago", "-") : "-";

        TextView txtResumen = v.findViewById(R.id.tvConfirmacion);
        txtResumen.setText("Resumen:\nProducto id: " + productoId
                + "\nPago: " + metodoPago);

        return v;
    }
}